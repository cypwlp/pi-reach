import { decodeClientFrameV2, encodeServerFrameV2, } from "../protocol/v2/index.js";
import { MAX_TOOL_DETAILS_QUEUE_BYTES } from "../vendor/protocol/session/index.js";
import { decodeRoute, decodeRoutePayload, parseJson } from "../vendor/protocol/outer/index.js";
/**
 * A Host-side protocol-v2 channel for one authorized Owner. The relay
 * authenticates and injects `source_owner_id` for Owner-to-Host routes; this
 * channel only accepts routes for its immutable endpoint identity and owner.
 */
export class V2PeerChannel {
    relay;
    ownerId;
    host;
    onMessage;
    unsubscribe;
    constructor(relay, ownerId, host, onMessage) {
        this.relay = relay;
        this.ownerId = ownerId;
        this.host = host;
        this.onMessage = onMessage;
        const listener = (line) => this.onLine(line);
        relay.on("message", listener);
        this.unsubscribe = () => relay.off("message", listener);
    }
    getPeerId() {
        return this.ownerId;
    }
    sendV2(msg) {
        try {
            const ct = Buffer.from(encodeServerFrameV2(msg)).toString("base64");
            const line = JSON.stringify({
                type: "route",
                purpose: msg.type === "pair_ok" || msg.type === "pair_error" ? "pairing" : "session",
                device_id: this.host.deviceId,
                endpoint_id: this.host.endpointId,
                runtime_instance_id: this.host.runtimeInstanceId,
                target_owner_id: this.ownerId,
                ct,
            });
            if (msg.type === "tool_details_chunk" && (this.relay.bufferedAmount ?? 0) + Buffer.byteLength(line) > MAX_TOOL_DETAILS_QUEUE_BYTES) {
                return false;
            }
            this.relay.send(line);
            return true;
        }
        catch {
            if (msg.type === "timeline_event" && msg.event.kind === "run_end")
                console.warn("[pi-reach] run_end send failed", {
                    event_id: msg.event.event_id, group_id: msg.event.group_id, event_seq: msg.event.event_seq,
                    session_id: msg.session_id, leaf_id: msg.leaf_id,
                });
            // Formal history recovers messages lost while the relay reconnects.
            return false;
        }
    }
    detach() {
        this.unsubscribe();
    }
    onLine(line) {
        const outer = parseIncomingRoute(line, this.host, this.ownerId);
        if (!outer)
            return;
        const payload = decodeRoutePayload(outer);
        if (!payload)
            return;
        try {
            const frame = decodeClientFrameV2(payload);
            // Pair requests have one owner in installOwnerRouter. Letting an active
            // session binding process retries would duplicate or misroute replies.
            if (frame.type === "pair_request")
                return;
            const expectedPurpose = "session";
            if (outer.purpose !== expectedPurpose)
                return;
            this.onMessage(frame);
        }
        catch {
            this.sendUpgradeRequired(outer.ct);
        }
    }
    sendUpgradeRequired(ct) {
        try {
            const raw = JSON.parse(Buffer.from(ct, "base64").toString("utf8"));
            const id = typeof raw.id === "string" ? raw.id : undefined;
            const channelId = typeof raw.channel_id === "string" ? raw.channel_id : undefined;
            if (!id)
                return;
            this.sendV2({
                protocol_version: 2,
                type: "protocol_error",
                ...(channelId ? { target_channel_id: channelId } : {}),
                in_reply_to: id,
                code: "protocol_upgrade_required",
                message: "Protocol v2 is required",
            });
        }
        catch {
            // Invalid bytes without a request id are not targetable.
        }
    }
}
export function parseIncomingRoute(line, host, ownerId) {
    const route = decodeRoute(parseJson(line));
    if (!route ||
        route.device_id !== host.deviceId ||
        route.endpoint_id !== host.endpointId ||
        route.runtime_instance_id !== host.runtimeInstanceId ||
        typeof route.source_owner_id !== "string" ||
        route.target_owner_id !== undefined) {
        return null;
    }
    if (ownerId !== undefined && route.source_owner_id !== ownerId)
        return null;
    return route;
}
export function sendRoute(relay, host, ownerId, purpose, ct) {
    relay.send(JSON.stringify({
        type: "route",
        purpose,
        device_id: host.deviceId,
        endpoint_id: host.endpointId,
        runtime_instance_id: host.runtimeInstanceId,
        target_owner_id: ownerId,
        ct,
    }));
}
//# sourceMappingURL=peer_channel.js.map