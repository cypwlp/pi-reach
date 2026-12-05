import { randomUUID } from "node:crypto";
export const USER_DELIVERY_START_TIMEOUT_MS = 30_000;
export const MAX_USER_DELIVERY_ENTRIES = 32;
export const MAX_USER_DELIVERY_BYTES = 8 * 1024 * 1024;
const MAX_LATE_DELIVERY_RECORDS = 128;
export class UserDeliveryQueue {
    isIdle;
    isCurrent;
    send;
    onUnknownDelivery;
    onQueueChanged;
    canQueueItem;
    clock;
    startTimeoutMs;
    maxEntries;
    maxBytes;
    jobs = new Map();
    queue = [];
    lateTokens = [];
    active;
    scheduled;
    queuedPayloadCount = 0;
    queuedPayloadBytes = 0;
    constructor(options) {
        this.isIdle = options.isIdle;
        this.isCurrent = options.isCurrent;
        this.send = options.send;
        this.onUnknownDelivery = options.onUnknownDelivery;
        this.onQueueChanged = options.onQueueChanged;
        this.canQueueItem = options.canQueueItem ?? (() => true);
        this.clock = options.clock ?? Date.now;
        this.startTimeoutMs = positiveInteger(options.startTimeoutMs, USER_DELIVERY_START_TIMEOUT_MS);
        this.maxEntries = positiveInteger(options.maxEntries, MAX_USER_DELIVERY_ENTRIES);
        this.maxBytes = positiveInteger(options.maxBytes, MAX_USER_DELIVERY_BYTES);
    }
    enqueue(content, correlation, scope, payload = payloadFromContent(content)) {
        if (!this.isCurrentScope(scope))
            return false;
        const existing = this.findTarget(scope.ownerId, scope.service, scope.clientRequestId);
        if (existing)
            return payloadEquals(existing.payload, payload) ? "duplicate" : "conflict";
        const bytes = contentBytes(content) + (payload.attachment_metadata ? Buffer.byteLength(JSON.stringify(payload), "utf8") : 0);
        const deliveryToken = randomUUID();
        const job = {
            scope: { ...scope, deliveryToken },
            correlation: { ...correlation, deliveryToken },
            bytes,
            createdAt: this.clock(),
            content,
            payload: copyPayload(payload),
            state: "queued",
            dispatching: false,
            steered: false,
            timer: undefined,
        };
        if (!this.canQueueItem(scope, this.itemFor(job)))
            return "rejected";
        if (this.queuedPayloadCount >= this.maxEntries || this.queuedPayloadBytes + bytes > this.maxBytes)
            return "rejected";
        this.jobs.set(deliveryToken, job);
        this.queue.push(job);
        this.queuedPayloadCount += 1;
        this.queuedPayloadBytes += bytes;
        // 同步回执紧随其后发出；此刻若报告可编辑，PWA 会把马上投递的消息移入排队区一帧再移回。
        job.dispatching = this.queue.length === 1 && !this.active && this.isIdle();
        this.scheduleDrain();
        return "queued";
    }
    snapshot(ownerId, service) {
        const items = [];
        for (const job of this.jobs.values()) {
            if (!this.matches(job, ownerId, service) || (job.state !== "queued" && job.state !== "in_flight"))
                continue;
            items.push(this.itemFor(job));
        }
        return items;
    }
    lookup(ownerId, service, clientRequestId) {
        const job = this.findTarget(ownerId, service, clientRequestId);
        return job?.state === "queued" || job?.state === "in_flight" ? job.state : null;
    }
    clearQueued(ownerId, service, targetId) {
        const removed = [];
        for (const job of [...this.jobs.values()]) {
            if (!isEditable(job) || !this.matches(job, ownerId, service))
                continue;
            if (targetId !== undefined && job.scope.clientRequestId !== targetId)
                continue;
            removed.push(job.scope);
            this.remove(job);
        }
        this.rescheduleAfterMutation();
        return removed;
    }
    steer(ownerId, service, targetId) {
        const job = this.findTarget(ownerId, service, targetId);
        if (!job || !isEditable(job) || job.content === undefined)
            return { kind: "missing" };
        job.state = "steering";
        this.queue = this.queue.filter((candidate) => candidate !== job);
        if (this.queue.length === 0 && !this.active)
            this.cancelScheduledDrain();
        try {
            this.send(job.content, job.correlation, { deliverAs: "steer" });
        }
        catch {
            // SDK 抛错并不证明未投递；同步 start/commit 更不能被 catch 降级。
            if (job.state !== "steering" || !this.jobs.has(job.scope.deliveryToken))
                return { kind: "sent", scope: job.scope };
            this.failBeforeStart(job);
            return { kind: "unknown_delivery", scope: job.scope };
        }
        if (job.state === "steering" && this.jobs.has(job.scope.deliveryToken)) {
            this.releasePayload(job);
            job.state = "timed_out";
            job.steered = true;
            this.retainLateRecord(job);
        }
        this.scheduleDrain();
        return { kind: "sent", scope: job.scope };
    }
    /**
     * 停止本轮后撤回仍可编辑的排队消息，与 Pi 终端 Esc 把队列放回输入框一致，避免下一条接着开始新一轮。
     * includeSteered 表示 SDK 的插入队列已被清空，此时尚未开始的插入也不会再开始。
     */
    withdrawAfterCancel(includeSteered) {
        const withdrawn = [];
        for (const job of [...this.jobs.values()]) {
            const steered = job.steered && job.state === "timed_out";
            if (!isEditable(job) && !(includeSteered && steered))
                continue;
            this.followCurrentTip(job);
            if (!this.isCurrentScope(job.scope))
                continue;
            withdrawn.push({ scope: job.scope, correlation: job.correlation, steered });
            this.remove(job);
        }
        this.rescheduleAfterMutation();
        return withdrawn;
    }
    scheduleDrain() {
        if (this.scheduled || this.queue.length === 0)
            return;
        this.scheduled = setImmediate(() => {
            this.scheduled = undefined;
            this.drain();
        });
    }
    onUserStarted(started) {
        if (started.role !== "user")
            return null;
        const job = this.jobFor(started.correlation);
        if (!job)
            return null;
        this.followCurrentTip(job);
        if (!this.isCurrentScope(job.scope)) {
            this.remove(job);
            return null;
        }
        if (job.state !== "in_flight" && job.state !== "steering" && job.state !== "timed_out")
            return null;
        this.clearTimer(job);
        this.releasePayload(job);
        job.state = "started";
        this.retainLateRecord(job);
        if (this.active === job)
            this.active = undefined;
        this.scheduleDrain();
        return job.scope;
    }
    onUserPublished(event, correlation) {
        if (event.kind !== "user")
            return null;
        const job = this.jobFor(correlation);
        if (!job)
            return null;
        if (job.scope.sessionId !== event.session_id) {
            this.remove(job);
            return null;
        }
        job.scope = { ...job.scope, leafId: event.leaf_id };
        if (!this.isCurrentScope(job.scope)) {
            this.remove(job);
            return null;
        }
        if (job.state === "queued")
            return null;
        const scope = job.scope;
        this.remove(job);
        this.scheduleDrain();
        return scope;
    }
    clearOwner(ownerId, service) {
        this.clearWhere((scope) => scope.ownerId === ownerId && (service === undefined || scope.service === service));
    }
    clearAll() {
        this.clearWhere(() => true);
    }
    drain() {
        if (this.active || !this.isIdle()) {
            this.withdrawDispatching();
            return;
        }
        for (;;) {
            const job = this.queue.shift();
            if (!job)
                return;
            if (!this.jobs.has(job.scope.deliveryToken)) {
                this.remove(job);
                continue;
            }
            this.followCurrentTip(job);
            if (!this.isCurrentScope(job.scope)) {
                this.remove(job);
                continue;
            }
            if (job.state !== "queued" || job.content === undefined) {
                this.remove(job);
                continue;
            }
            job.state = "in_flight";
            job.dispatching = false;
            this.active = job;
            this.notifyQueueChanged(job.scope);
            try {
                this.send(job.content, job.correlation);
            }
            catch {
                this.failBeforeStart(job);
                continue;
            }
            if (job.state === "in_flight")
                this.startTimer(job);
            return;
        }
    }
    /** 入队后 Pi 在 drain 前转忙：消息仍在排队，补发快照恢复可编辑。 */
    withdrawDispatching() {
        for (const job of this.queue) {
            if (!job.dispatching)
                continue;
            job.dispatching = false;
            if (this.jobs.has(job.scope.deliveryToken) && this.isCurrentScope(job.scope))
                this.notifyQueueChanged(job.scope);
        }
    }
    startTimer(job) {
        job.timer = setTimeout(() => this.failBeforeStart(job), this.startTimeoutMs);
        job.timer.unref?.();
    }
    failBeforeStart(job) {
        if ((job.state !== "in_flight" && job.state !== "steering") || !this.jobs.has(job.scope.deliveryToken))
            return;
        this.followCurrentTip(job);
        this.clearTimer(job);
        this.releasePayload(job);
        if (this.active === job)
            this.active = undefined;
        job.state = "timed_out";
        this.retainLateRecord(job);
        if (this.isCurrentScope(job.scope)) {
            this.onUnknownDelivery(job.scope);
            this.notifyQueueChanged(job.scope);
        }
        this.scheduleDrain();
    }
    retainLateRecord(job) {
        if (!this.lateTokens.includes(job.scope.deliveryToken))
            this.lateTokens.push(job.scope.deliveryToken);
        while (this.lateTokens.length > MAX_LATE_DELIVERY_RECORDS) {
            const token = this.lateTokens.shift();
            if (!token)
                return;
            const oldest = this.jobs.get(token);
            if (oldest)
                this.remove(oldest);
        }
    }
    clearWhere(predicate) {
        let removed = false;
        for (const job of [...this.jobs.values()]) {
            if (!predicate(job.scope))
                continue;
            this.remove(job);
            removed = true;
        }
        if (removed)
            this.rescheduleAfterMutation();
    }
    rescheduleAfterMutation() {
        if (this.queue.length === 0 && !this.active)
            this.cancelScheduledDrain();
        else
            this.scheduleDrain();
    }
    findTarget(ownerId, service, targetId) {
        for (const job of this.jobs.values()) {
            if (job.scope.clientRequestId === targetId && this.matches(job, ownerId, service))
                return job;
        }
        return undefined;
    }
    matches(job, ownerId, service) {
        if (job.scope.ownerId === ownerId && job.scope.service === service)
            this.followCurrentTip(job);
        return job.scope.ownerId === ownerId
            && job.scope.service === service
            && job.scope.sessionId === service.sessionId
            && job.scope.leafId === service.leafId
            && this.isCurrentScope(job.scope);
    }
    followCurrentTip(job) {
        // 普通 native append 会推进 leaf；显式 reset 必须先 clearAll，且跟随后仍检查 isCurrent。
        if ((job.state === "queued" || job.state === "in_flight" || job.state === "steering" || job.state === "timed_out")
            && job.scope.sessionId === job.scope.service.sessionId
            && job.scope.leafId !== job.scope.service.leafId) {
            job.scope = { ...job.scope, leafId: job.scope.service.leafId };
        }
    }
    itemFor(job) {
        const payload = job.payload ?? { text: "" };
        return {
            id: job.scope.clientRequestId,
            text: payload.display_text ?? payload.text,
            ...(payload.images?.length ? { images: payload.images.map((image) => ({ ...image })) } : {}),
            sender_ref: job.scope.ownerId,
            editable: isEditable(job),
            created_at: job.createdAt,
        };
    }
    jobFor(correlation) {
        return correlation.deliveryToken ? this.jobs.get(correlation.deliveryToken) : undefined;
    }
    isCurrentScope(scope) {
        return this.isCurrent(scope);
    }
    releasePayload(job) {
        if (job.content === undefined)
            return;
        job.payload?.on_release?.();
        job.content = undefined;
        job.payload = undefined;
        this.queuedPayloadCount -= 1;
        this.queuedPayloadBytes -= job.bytes;
    }
    clearTimer(job) {
        if (!job.timer)
            return;
        clearTimeout(job.timer);
        job.timer = undefined;
    }
    remove(job) {
        this.clearTimer(job);
        this.releasePayload(job);
        if (this.active === job)
            this.active = undefined;
        this.jobs.delete(job.scope.deliveryToken);
        this.queue = this.queue.filter((candidate) => candidate !== job);
        this.lateTokens = this.lateTokens.filter((token) => token !== job.scope.deliveryToken);
    }
    notifyQueueChanged(scope) {
        try {
            this.onQueueChanged?.(scope);
        }
        catch {
            // Queue delivery must not depend on a best-effort snapshot send.
        }
    }
    cancelScheduledDrain() {
        if (!this.scheduled)
            return;
        clearImmediate(this.scheduled);
        this.scheduled = undefined;
    }
}
function isEditable(job) {
    return job.state === "queued" && !job.dispatching;
}
function positiveInteger(value, fallback) {
    return Number.isFinite(value) && value !== undefined && value > 0 ? Math.floor(value) : fallback;
}
function copyPayload(payload) {
    return {
        text: payload.text,
        ...(payload.attachment_ids ? { attachment_ids: [...payload.attachment_ids],
            attachment_metadata: payload.attachment_metadata, display_text: payload.display_text,
            on_release: payload.on_release } : {}),
        ...(payload.images?.length ? { images: payload.images.map((image) => ({ ...image })) } : {}),
    };
}
function payloadEquals(left, right) {
    return left !== undefined && JSON.stringify(left) === JSON.stringify(right);
}
function payloadFromContent(content) {
    if (typeof content === "string")
        return { text: content };
    const text = content.filter((part) => part.type === "text").map((part) => part.text).join("");
    const images = content
        .filter((part) => part.type === "image")
        .map((part) => ({ data: part.data, mime: part.mimeType }));
    return { text, ...(images.length ? { images } : {}) };
}
function contentBytes(content) {
    if (typeof content === "string")
        return Buffer.byteLength(content, "utf8");
    let bytes = 0;
    for (const part of content) {
        bytes += Buffer.byteLength(part.type === "text" ? part.text : part.data, "utf8");
        if (part.type === "image")
            bytes += Buffer.byteLength(part.mimeType, "utf8");
    }
    return bytes;
}
//# sourceMappingURL=user_delivery.js.map