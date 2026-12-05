import { randomUUID } from "node:crypto";
import { handleSessionNew } from "./handlers.js";
const DEFAULT_TIMEOUT_MS = 5_000;
/** Bridges a remote action to Pi's command-only, process-local newSession API. */
export class SessionNewBridge {
    options;
    pending = new Map();
    timeoutMs = DEFAULT_TIMEOUT_MS;
    running = false;
    switchPermit = false;
    constructor(options) {
        this.options = options;
    }
    dispatch(sender, frame) {
        const pi = this.options.getPi();
        if (!pi) {
            sender.send({ type: "action_error", in_reply_to: frame.id, action: "session_new", error: "session replacement is unavailable" });
            return;
        }
        if (this.running || this.pending.size > 0) {
            sender.send({ type: "action_error", in_reply_to: frame.id, action: "session_new", error: "session replacement is already in progress" });
            return;
        }
        const token = randomUUID();
        const pending = {};
        pending.sender = sender;
        pending.frame = frame;
        pending.timer = setTimeout(() => this.fail(token, pending, "session replacement dispatch timed out"), this.timeoutMs);
        pending.timer.unref();
        this.pending.set(token, pending);
        try {
            void Promise.resolve(pi.sendUserMessage(`/pi-reach internal-session-new ${token}`, { expandPromptTemplates: true }))
                .catch(() => this.fail(token, pending, "session replacement dispatch failed"));
        }
        catch {
            this.fail(token, pending, "session replacement dispatch failed");
        }
    }
    async run(token, ctx) {
        const normalized = token.trim();
        const pending = this.pending.get(normalized);
        if (!pending || pending.running || this.running)
            return;
        clearTimeout(pending.timer);
        pending.running = true;
        this.running = true;
        this.switchPermit = true;
        this.options.onCommandContext(ctx);
        const sender = { send: (message) => this.complete(normalized, pending, message) };
        try {
            await handleSessionNew(ctx, sender, pending.frame, this.options.onReplaced);
        }
        finally {
            this.switchPermit = false;
            this.running = false;
            this.options.onFinished();
        }
    }
    beforeSwitch(reason) {
        if (!this.running)
            return undefined;
        if (reason === "new" && this.switchPermit) {
            this.switchPermit = false;
            return undefined;
        }
        return { cancel: true };
    }
    beforeFork() { return this.running ? { cancel: true } : undefined; }
    isRunning() { return this.running; }
    clear(error = "session replacement cancelled") {
        for (const [token, pending] of [...this.pending])
            this.fail(token, pending, error);
    }
    setTimeoutForTest(timeoutMs) {
        this.timeoutMs = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULT_TIMEOUT_MS;
    }
    fail(token, pending, error) {
        this.complete(token, pending, { type: "action_error", in_reply_to: pending.frame.id, action: "session_new", error });
    }
    complete(token, pending, message) {
        if (this.pending.get(token) !== pending)
            return;
        this.pending.delete(token);
        clearTimeout(pending.timer);
        pending.sender.send(message);
    }
}
//# sourceMappingURL=session_new_bridge.js.map