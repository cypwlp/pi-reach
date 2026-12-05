const RECONNECT_BACKOFFS_MS = [1_000, 2_000, 5_000, 10_000, 30_000];
export class RelayLifecycle {
    deps;
    activeRelay = null;
    pendingCandidate = null;
    currentRelayUrl = null;
    identity = null;
    initialAttempt = null;
    cancelInitialAttempt = null;
    reconnectTimer = null;
    reconnectAttempt = 0;
    generation = 0;
    isDisposed = false;
    currentState = "idle";
    currentDisplayStatus = "off";
    closedCandidates = new WeakSet();
    constructor(deps) {
        this.deps = deps;
    }
    get state() { return this.currentState; }
    get relay() { return this.activeRelay; }
    get relayUrl() { return this.currentRelayUrl; }
    get keypair() { return this.identity; }
    get disposed() { return this.isDisposed; }
    get hasPendingReconnect() { return this.reconnectTimer !== null; }
    get status() {
        if (this.currentState === "idle")
            return "disconnected";
        return this.activeRelay?.isOpen() ? "connected" : "reconnecting";
    }
    get displayStatus() { return this.currentDisplayStatus; }
    isCurrent(candidate) {
        return !this.isDisposed && this.currentState === "started" && this.activeRelay === candidate;
    }
    setDisposed(value) {
        this.isDisposed = value;
    }
    start(ctx) {
        const existing = this.initialAttempt;
        if (existing)
            return existing;
        if (this.currentState !== "idle") {
            const message = this.status === "reconnecting"
                ? "[pi-reach] Relay is reconnecting in background."
                : "[pi-reach] Already connected.";
            this.notify(ctx, message, "warning");
            return Promise.resolve("completed");
        }
        const expectedGeneration = ++this.generation;
        this.setDisplayStatus("connecting");
        const operation = this.startInitial(ctx, expectedGeneration).catch((error) => {
            this.markInitialFailure(expectedGeneration);
            throw error;
        });
        let cancel;
        const cancellation = new Promise((resolve) => {
            cancel = () => resolve("cancelled");
        });
        const attempt = Promise.race([operation.then(() => "completed"), cancellation]);
        this.initialAttempt = attempt;
        this.cancelInitialAttempt = cancel;
        void operation.catch(() => undefined);
        void attempt.then(() => this.clearInitialAttempt(attempt, cancel), () => this.clearInitialAttempt(attempt, cancel));
        return attempt;
    }
    waitForInitial() {
        return this.initialAttempt ?? Promise.resolve("completed");
    }
    stop() {
        this.generation += 1;
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        this.reconnectAttempt = 0;
        const active = this.activeRelay;
        const pending = this.pendingCandidate;
        const cancel = this.cancelInitialAttempt;
        this.activeRelay = null;
        this.pendingCandidate = null;
        this.currentRelayUrl = null;
        this.initialAttempt = null;
        this.cancelInitialAttempt = null;
        this.currentState = "idle";
        this.setDisplayStatus("off");
        cancel?.();
        if (active)
            this.closeCandidateOnce(active);
        if (pending && pending !== active)
            this.closeCandidateOnce(pending);
        this.deps.onDisconnected();
        this.deps.onStateChange();
    }
    async startInitial(ctx, expectedGeneration) {
        let identity;
        try {
            identity = await this.deps.loadIdentity();
        }
        catch (error) {
            if (!this.isOperationCurrent(expectedGeneration))
                return;
            if (this.deps.handleIdentityError(error, ctx)) {
                this.setDisplayStatus("failed");
                return;
            }
            throw error;
        }
        if (!this.isOperationCurrent(expectedGeneration))
            return;
        this.identity = identity;
        const resolution = this.deps.resolveRelayUrl();
        this.currentRelayUrl = resolution.url;
        this.currentState = "started";
        this.deps.onStateChange();
        this.notify(ctx, this.deps.describeConnection(resolution));
        let options;
        try {
            options = await this.deps.buildConnectOptions(ctx.cwd);
        }
        catch (error) {
            this.handleConnectionFailure(expectedGeneration, resolution.url, ctx, error);
            return;
        }
        if (!this.isReconnectCurrent(expectedGeneration))
            return;
        const candidate = this.deps.createClient(resolution.url, identity);
        this.pendingCandidate = candidate;
        try {
            await candidate.connect(options);
        }
        catch (error) {
            this.clearCandidate(candidate, true);
            this.handleConnectionFailure(expectedGeneration, resolution.url, ctx, error);
            return;
        }
        if (!this.isReconnectCurrent(expectedGeneration) || this.pendingCandidate !== candidate) {
            this.closeCandidateOnce(candidate);
            return;
        }
        this.pendingCandidate = null;
        this.activeRelay = candidate;
        this.reconnectAttempt = 0;
        this.setDisplayStatus("connected");
        candidate.on("close", () => this.onRelayClose(candidate));
        this.deps.onConnected(candidate, ctx);
        this.deps.onStateChange();
    }
    scheduleReconnect(url) {
        if (!this.identity || this.isDisposed || this.currentState !== "started")
            return;
        if (this.reconnectTimer)
            clearTimeout(this.reconnectTimer);
        const expectedGeneration = ++this.generation;
        const delay = RECONNECT_BACKOFFS_MS[Math.min(this.reconnectAttempt++, RECONNECT_BACKOFFS_MS.length - 1)];
        this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            if (!this.isReconnectCurrent(expectedGeneration))
                return;
            void this.reconnect(url, expectedGeneration);
        }, delay);
    }
    async reconnect(url, expectedGeneration) {
        const identity = this.identity;
        if (!identity || !this.isReconnectCurrent(expectedGeneration))
            return;
        let options;
        try {
            options = await this.deps.buildConnectOptions();
        }
        catch {
            if (this.isReconnectCurrent(expectedGeneration)) {
                this.deps.onStateChange();
                this.scheduleReconnect(url);
            }
            return;
        }
        if (!this.isReconnectCurrent(expectedGeneration) || this.identity !== identity)
            return;
        const candidate = this.deps.createClient(url, identity);
        this.pendingCandidate = candidate;
        try {
            await candidate.connect(options);
        }
        catch {
            this.clearCandidate(candidate, true);
            if (this.isReconnectCurrent(expectedGeneration)) {
                this.deps.onStateChange();
                this.scheduleReconnect(url);
            }
            return;
        }
        if (!this.isReconnectCurrent(expectedGeneration) || this.pendingCandidate !== candidate) {
            this.closeCandidateOnce(candidate);
            return;
        }
        this.pendingCandidate = null;
        this.activeRelay = candidate;
        this.reconnectAttempt = 0;
        this.setDisplayStatus("connected");
        candidate.on("close", () => this.onRelayClose(candidate));
        this.deps.onConnected(candidate);
        this.deps.onStateChange();
    }
    onRelayClose(closed) {
        if (closed !== this.activeRelay || this.currentState === "idle")
            return;
        this.activeRelay = null;
        this.setDisplayStatus("reconnecting");
        this.deps.onDisconnected();
        this.deps.onStateChange();
        if (this.currentRelayUrl)
            this.scheduleReconnect(this.currentRelayUrl);
    }
    handleConnectionFailure(expectedGeneration, url, ctx, error) {
        if (!this.isReconnectCurrent(expectedGeneration))
            return;
        this.notify(ctx, `[pi-reach] Relay unavailable; reconnecting in background: ${String(error)}`, "warning");
        this.setDisplayStatus("reconnecting");
        this.deps.onStateChange();
        this.scheduleReconnect(url);
    }
    markInitialFailure(expectedGeneration) {
        if (!this.isOperationCurrent(expectedGeneration))
            return;
        const active = this.activeRelay;
        const pending = this.pendingCandidate;
        this.activeRelay = null;
        this.pendingCandidate = null;
        this.currentRelayUrl = null;
        this.currentState = "idle";
        this.reconnectAttempt = 0;
        if (active)
            this.closeCandidateOnce(active);
        if (pending && pending !== active)
            this.closeCandidateOnce(pending);
        this.setDisplayStatus("failed");
    }
    setDisplayStatus(status) {
        this.currentDisplayStatus = status;
        // 本地展示状态不改变既有 Relay 控制事件的发送时机。
        this.deps.onDisplayStatusChange();
    }
    clearCandidate(candidate, close) {
        if (this.pendingCandidate !== candidate)
            return;
        this.pendingCandidate = null;
        if (close)
            this.closeCandidateOnce(candidate);
    }
    closeCandidateOnce(candidate) {
        if (this.closedCandidates.has(candidate))
            return;
        this.closedCandidates.add(candidate);
        candidate.close();
    }
    clearInitialAttempt(attempt, cancel) {
        if (this.initialAttempt === attempt)
            this.initialAttempt = null;
        if (this.cancelInitialAttempt === cancel)
            this.cancelInitialAttempt = null;
    }
    isOperationCurrent(expected) {
        return !this.isDisposed && this.generation === expected;
    }
    isReconnectCurrent(expected) {
        return this.currentState === "started" && this.isOperationCurrent(expected);
    }
    notify(ctx, message, kind = "info") {
        try {
            ctx.ui.notify(message, kind);
        }
        catch { /* stale context */ }
    }
}
//# sourceMappingURL=relay_lifecycle.js.map