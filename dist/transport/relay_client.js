import { EventEmitter } from "node:events";
import WebSocket from "ws";
import { PROTOCOL_VERSION } from "../vendor/protocol/outer/index.js";
import { ed25519Sign } from "../pairing/crypto.js";
const CONNECT_TIMEOUT_MS = 10_000;
const AUTH_TIMEOUT_MS = 5_000;
const LIVENESS_TIMEOUT_MS = 70_000;
const LIVENESS_CHECK_MS = 20_000;
/** Authenticated WebSocket client for the endpoint relay. */
export class RelayClient extends EventEmitter {
    url;
    keypair;
    ws = null;
    lastActivityAt = 0;
    livenessTimer = null;
    livenessSocket = null;
    pendingConnection = null;
    pendingMessage = null;
    constructor(url, keypair) {
        super();
        this.url = url;
        this.keypair = keypair;
    }
    connect(options = { role: "owner" }) {
        this.close();
        return new Promise((resolve, reject) => {
            const ws = new WebSocket(this.url);
            const onEarlyClose = () => this.abortPendingConnection(ws, new Error("relay connection closed"), false);
            const onOpen = () => {
                this.clearConnectTimer(ws);
                void this.finishConnection(ws, options);
            };
            this.ws = ws;
            const pending = { ws, resolve, reject, onEarlyClose, onOpen, connectTimer: null };
            this.pendingConnection = pending;
            pending.connectTimer = setTimeout(() => this.abortPendingConnection(ws, new Error("relay connection timeout"), true), CONNECT_TIMEOUT_MS);
            ws.on("error", (error) => {
                if (this.ws !== ws)
                    return;
                this.reportError(error);
                if (this.isPendingConnection(ws))
                    this.abortPendingConnection(ws, error, true);
            });
            ws.once("close", onEarlyClose);
            ws.once("open", onOpen);
        });
    }
    isOpen() {
        return this.ws?.readyState === WebSocket.OPEN;
    }
    get bufferedAmount() { return this.ws?.bufferedAmount ?? 0; }
    send(line) {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            throw new Error("relay: not connected");
        }
        this.ws.send(line);
    }
    sendControl(frame) {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN)
            return false;
        try {
            this.ws.send(JSON.stringify(frame));
            return true;
        }
        catch (error) {
            this.reportError(this.asError(error));
            return false;
        }
    }
    close() {
        const ws = this.ws;
        if (!ws)
            return;
        this.stopLiveness(ws);
        if (this.isPendingConnection(ws)) {
            this.abortPendingConnection(ws, new Error("relay connection closed"), true);
            return;
        }
        this.ws = null;
        ws.close();
    }
    async finishConnection(ws, options) {
        if (!this.isPendingConnection(ws))
            return;
        try {
            await this.authenticate(ws, options);
            if (!this.isPendingConnection(ws))
                return;
            this.lastActivityAt = Date.now();
            const pending = this.pendingConnection;
            if (!pending || pending.ws !== ws)
                return;
            ws.removeListener("close", pending.onEarlyClose);
            ws.on("message", (raw) => {
                if (this.ws !== ws)
                    return;
                this.lastActivityAt = Date.now();
                const text = Buffer.isBuffer(raw) ? raw.toString() : String(raw);
                for (const line of text.split("\n")) {
                    const trimmed = line.trim();
                    if (trimmed)
                        this.emit("message", trimmed);
                }
            });
            ws.on("ping", () => { if (this.ws === ws)
                this.lastActivityAt = Date.now(); });
            ws.on("pong", () => { if (this.ws === ws)
                this.lastActivityAt = Date.now(); });
            ws.on("close", () => {
                if (this.ws !== ws)
                    return;
                this.stopLiveness(ws);
                this.ws = null;
                this.emit("close");
            });
            this.startLiveness(ws);
            this.resolvePendingConnection(ws);
        }
        catch (error) {
            this.abortPendingConnection(ws, this.asError(error), true);
        }
    }
    startLiveness(ws) {
        this.stopLiveness();
        this.livenessSocket = ws;
        this.livenessTimer = setInterval(() => {
            if (Date.now() - this.lastActivityAt > LIVENESS_TIMEOUT_MS) {
                this.stopLiveness(ws);
                ws.terminate();
            }
        }, LIVENESS_CHECK_MS);
    }
    stopLiveness(ws) {
        if (!this.livenessTimer || (ws && this.livenessSocket !== ws))
            return;
        clearInterval(this.livenessTimer);
        this.livenessTimer = null;
        this.livenessSocket = null;
    }
    async authenticate(ws, options) {
        this.assertPendingConnection(ws);
        const pubkey = Buffer.from(this.keypair.publicKey).toString("base64");
        const hello = options.role === "host"
            ? {
                type: "hello",
                protocol_version: PROTOCOL_VERSION,
                role: "host",
                pubkey,
                endpoint_id: options.endpointId,
                runtime_instance_id: options.runtimeInstanceId,
                metadata: options.metadata,
                authorized_owner_ids: options.authorizedOwnerIds,
            }
            : { type: "hello", protocol_version: PROTOCOL_VERSION, role: "owner", pubkey };
        this.rawSend(ws, JSON.stringify(hello));
        const challengeRaw = await this.nextMessage(ws);
        this.assertPendingConnection(ws);
        let challenge;
        try {
            challenge = JSON.parse(challengeRaw);
        }
        catch {
            throw new Error(`relay auth_failed: not JSON: ${challengeRaw}`);
        }
        if (challenge.type === "error") {
            const detail = challenge.code || challenge.message || "unknown";
            throw new Error(`relay rejected hello: ${detail}`);
        }
        if (challenge.type !== "challenge" || !challenge.nonce) {
            throw new Error(`relay auth_failed: expected challenge, got ${challengeRaw}`);
        }
        const nonce = Buffer.from(challenge.nonce, "base64");
        const auth = {
            type: "auth",
            sig: Buffer.from(ed25519Sign(this.keypair.secretKey, nonce)).toString("base64"),
        };
        this.assertPendingConnection(ws);
        this.rawSend(ws, JSON.stringify(auth));
    }
    nextMessage(ws) {
        return new Promise((resolve, reject) => {
            let timer = null;
            let settled = false;
            const cleanup = () => {
                if (timer)
                    clearTimeout(timer);
                ws.removeListener("message", onMessage);
                ws.removeListener("error", onError);
                ws.removeListener("close", onClose);
                if (this.pendingMessage?.ws === ws)
                    this.pendingMessage = null;
            };
            const finish = (settle) => {
                if (settled)
                    return;
                settled = true;
                cleanup();
                settle();
            };
            const onMessage = (raw) => finish(() => resolve(Buffer.isBuffer(raw) ? raw.toString() : String(raw)));
            const onError = (error) => finish(() => reject(error));
            const onClose = () => finish(() => reject(new Error("relay connection closed")));
            timer = setTimeout(() => finish(() => reject(new Error("relay auth timeout"))), AUTH_TIMEOUT_MS);
            ws.once("message", onMessage);
            ws.once("error", onError);
            ws.once("close", onClose);
            this.pendingMessage = { ws, cancel: (error) => finish(() => reject(error)) };
        });
    }
    isPendingConnection(ws) {
        return this.ws === ws && this.pendingConnection?.ws === ws;
    }
    assertPendingConnection(ws) {
        if (!this.isPendingConnection(ws))
            throw new Error("relay connection closed");
    }
    resolvePendingConnection(ws) {
        const pending = this.pendingConnection;
        if (!pending || pending.ws !== ws)
            return;
        this.pendingConnection = null;
        this.clearPendingConnectionListeners(pending);
        pending.resolve();
    }
    abortPendingConnection(ws, error, terminate) {
        const pending = this.pendingConnection;
        if (!pending || pending.ws !== ws)
            return;
        this.pendingConnection = null;
        this.clearPendingConnectionListeners(pending);
        this.cancelPendingMessage(ws, error);
        this.stopLiveness(ws);
        if (this.ws === ws)
            this.ws = null;
        pending.reject(error);
        if (terminate)
            ws.terminate();
    }
    clearConnectTimer(ws) {
        const pending = this.pendingConnection;
        if (!pending || pending.ws !== ws || !pending.connectTimer)
            return;
        clearTimeout(pending.connectTimer);
        pending.connectTimer = null;
    }
    clearPendingConnectionListeners(pending) {
        if (pending.connectTimer)
            clearTimeout(pending.connectTimer);
        pending.connectTimer = null;
        pending.ws.removeListener("close", pending.onEarlyClose);
        pending.ws.removeListener("open", pending.onOpen);
    }
    cancelPendingMessage(ws, error) {
        const pending = this.pendingMessage;
        if (!pending || pending.ws !== ws)
            return;
        this.pendingMessage = null;
        pending.cancel(error);
    }
    reportError(error) {
        if (this.listenerCount("error") > 0)
            this.emit("error", error);
    }
    asError(error) {
        return error instanceof Error ? error : new Error(String(error));
    }
    rawSend(ws, data) {
        ws.send(data);
    }
}
//# sourceMappingURL=relay_client.js.map