import { createHash } from "node:crypto";
const MAX_ATTEMPTS_PER_RECORD = 128;
/** 幂等记录的默认容量与保留时长；超出容量或过期的记录被淘汰。 */
const DEFAULT_MAX_ENTRIES = 512;
const DEFAULT_TTL_MS = 10 * 60 * 1000;
export class V2SessionState {
    sessionIdValue;
    leafIdValue;
    maxEntries;
    ttlMs;
    clock;
    channels = new Map();
    records = new Map();
    // 弱引用让尝试历史随记录回收；不把可变 Set 暴露给任何快照消费者。
    attempts = new WeakMap();
    constructor(options) {
        this.assertId(options.sessionId, "sessionId");
        this.sessionIdValue = options.sessionId;
        this.leafIdValue = options.leafId;
        this.maxEntries = Math.max(1, Math.floor(options.maxEntries ?? DEFAULT_MAX_ENTRIES));
        this.ttlMs = Math.max(1, options.ttlMs ?? DEFAULT_TTL_MS);
        this.clock = options.clock ?? Date.now;
    }
    get sessionId() {
        return this.sessionIdValue;
    }
    get leafId() {
        return this.leafIdValue;
    }
    setScope(sessionId, leafId) {
        this.assertId(sessionId, "sessionId");
        if (sessionId === this.sessionIdValue && leafId === this.leafIdValue)
            return;
        this.sessionIdValue = sessionId;
        this.leafIdValue = leafId;
        this.records.clear();
    }
    hello(senderRef, channelId) {
        this.assertId(senderRef, "senderRef");
        this.assertId(channelId, "channelId");
        const state = { senderRef, channelId, ready: true, lastSeen: this.clock() };
        this.channels.set(this.channelKey(senderRef, channelId), state);
        return state;
    }
    touch(senderRef, channelId) {
        const current = this.get(senderRef, channelId);
        if (!current)
            return undefined;
        const state = { ...current, lastSeen: this.clock() };
        this.channels.set(this.channelKey(senderRef, channelId), state);
        return state;
    }
    get(senderRef, channelId) {
        return this.channels.get(this.channelKey(senderRef, channelId));
    }
    removeChannel(senderRef, channelId) {
        this.channels.delete(this.channelKey(senderRef, channelId));
    }
    removeOwner(senderRef) {
        for (const [key, channel] of this.channels)
            if (channel.senderRef === senderRef)
                this.channels.delete(key);
        for (const [key, record] of this.records)
            if (record.senderRef === senderRef)
                this.records.delete(key);
    }
    begin(request) {
        this.prune();
        this.assertId(request.senderRef, "senderRef");
        this.assertId(request.clientRequestId, "clientRequestId");
        this.assertId(request.attemptId, "attemptId");
        const key = this.recordKey(request.senderRef, request.clientRequestId);
        const fingerprint = fingerprintPayload(request.payload);
        const existing = this.records.get(key);
        if (existing) {
            if (existing.fingerprint === null)
                return { kind: "replay", record: { ...existing } };
            if (existing.status !== "cancelled") {
                existing.touchedAt = this.clock();
                this.records.delete(key);
                this.records.set(key, existing);
            }
            if (existing.fingerprint !== fingerprint)
                return { kind: "conflict", record: { ...existing } };
            // 只准入从未处理的新尝试；历史满额后不能淘汰旧 ID 来换取再准入。
            const attempts = this.attempts.get(existing);
            const seen = attempts.has(request.attemptId);
            if (!seen && attempts.size >= MAX_ATTEMPTS_PER_RECORD) {
                if (existing.status === "rejected" && existing.retryable === true) {
                    existing.rejectCode = "unavailable";
                    existing.retryable = false;
                }
                return { kind: "replay", record: { ...existing } };
            }
            if (!seen)
                attempts.add(request.attemptId);
            if (existing.status === "rejected" && existing.retryable === true && !seen) {
                existing.status = "received";
                existing.attemptId = request.attemptId;
                delete existing.rejectCode;
                delete existing.retryable;
                return { kind: "retry", record: { ...existing } };
            }
            return { kind: "replay", record: { ...existing } };
        }
        const record = {
            key,
            sessionId: this.sessionIdValue,
            leafId: this.leafIdValue,
            senderRef: request.senderRef,
            clientRequestId: request.clientRequestId,
            fingerprint,
            attemptId: request.attemptId,
            status: "received",
            touchedAt: this.clock(),
        };
        this.attempts.set(record, new Set([request.attemptId]));
        this.records.set(key, record);
        this.pruneCapacity();
        return { kind: "new", record: { ...record } };
    }
    update(key, status, details = {}) {
        this.prune();
        const record = this.records.get(key);
        if (!record)
            return undefined;
        record.status = status;
        if (details.messageId !== undefined)
            record.messageId = details.messageId;
        if (details.groupId !== undefined)
            record.groupId = details.groupId;
        record.touchedAt = this.clock();
        this.records.delete(key);
        this.records.set(key, record);
        return { ...record };
    }
    rememberUnknownDelivery(key) {
        const record = this.getRecord(key);
        if (record?.status === "accepted" || record?.status === "committed")
            return record;
        return this.update(key, "unknown_delivery");
    }
    getRecord(key) {
        this.prune();
        const record = this.records.get(key);
        return record ? { ...record } : undefined;
    }
    findByClientRequest(senderRef, clientRequestId) {
        const matches = (record) => record.sessionId === this.sessionIdValue
            && record.senderRef === senderRef && record.clientRequestId === clientRequestId
            && this.clock() - record.touchedAt < this.ttlMs;
        const current = this.records.get(this.recordKey(senderRef, clientRequestId));
        const record = current && matches(current) ? current : [...this.records.values()].find(matches);
        return record ? { ...record } : undefined;
    }
    reject(key, attemptId, code, retryable) {
        const record = this.getRecord(key);
        if (!record || (record.status !== "received" && record.status !== "queued"))
            return record;
        const rejected = this.update(key, "rejected");
        if (!rejected)
            return undefined;
        const stored = this.records.get(key);
        stored.attemptId = attemptId;
        stored.rejectCode = code;
        stored.retryable = retryable;
        return { ...stored };
    }
    markCancelled(key) {
        const record = this.getRecord(key);
        if (!record || (record.status !== "received" && record.status !== "queued"))
            return record;
        return this.update(key, "cancelled");
    }
    /** 停止本轮时撤回：插入后记为未知的消息也可结清，已开始或已提交的不能改写。 */
    markWithdrawn(key) {
        const record = this.getRecord(key);
        if (!record || (record.status !== "received" && record.status !== "queued" && record.status !== "unknown_delivery"))
            return undefined;
        return this.update(key, "cancelled");
    }
    markCancelledByClientRequest(senderRef, clientRequestId) {
        this.prune();
        this.assertId(senderRef, "senderRef");
        this.assertId(clientRequestId, "clientRequestId");
        const existing = this.findByClientRequest(senderRef, clientRequestId);
        if (existing) {
            const cancelled = this.markCancelled(existing.key);
            if (cancelled)
                return cancelled;
            // 查找与更新之间也可能跨过 TTL；成功取消仍需创建新鲜的有界证据。
        }
        const record = {
            key: this.recordKey(senderRef, clientRequestId),
            sessionId: this.sessionIdValue,
            leafId: this.leafIdValue,
            senderRef,
            clientRequestId,
            fingerprint: null,
            status: "cancelled",
            touchedAt: this.clock(),
        };
        this.records.set(record.key, record);
        this.pruneCapacity();
        return { ...record };
    }
    forget(key) {
        return this.records.delete(key);
    }
    snapshot() {
        this.prune();
        return { channels: [...this.channels.values()].map((channel) => ({ ...channel })), records: [...this.records.values()].map((record) => ({ ...record })) };
    }
    prune() {
        const now = this.clock();
        for (const [key, record] of this.records)
            if (now - record.touchedAt >= this.ttlMs)
                this.records.delete(key);
        this.pruneCapacity();
    }
    pruneCapacity() {
        while (this.records.size > this.maxEntries) {
            const oldest = this.records.keys().next().value;
            if (oldest === undefined)
                break;
            this.records.delete(oldest);
        }
    }
    recordKey(senderRef, clientRequestId) {
        return `${this.sessionIdValue}\u0000${this.leafIdValue ?? ""}\u0000${senderRef}\u0000${clientRequestId}`;
    }
    channelKey(senderRef, channelId) {
        return `${senderRef}\u0000${channelId}`;
    }
    assertId(value, name) {
        if (!value || value.length > 256)
            throw new Error(`${name} is invalid`);
    }
}
function fingerprintPayload(value) {
    const canonical = canonicalize(value);
    return createHash("sha256").update(JSON.stringify(canonical), "utf8").digest("hex");
}
function canonicalize(value) {
    if (value === null || typeof value === "string" || typeof value === "boolean")
        return value;
    if (typeof value === "number")
        return Number.isFinite(value) ? value : null;
    if (Array.isArray(value))
        return value.map(canonicalize);
    if (typeof value === "object") {
        const result = {};
        for (const key of Object.keys(value).sort())
            result[key] = canonicalize(value[key]);
        return result;
    }
    return String(value);
}
export function fingerprintV2Payload(value) {
    return fingerprintPayload(value);
}
//# sourceMappingURL=session_state.js.map