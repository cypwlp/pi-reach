export type V2IdempotencyStatus = "received" | "queued" | "accepted" | "committed" | "unknown_delivery" | "rejected" | "cancelled";
export type V2ChannelState = {
    readonly senderRef: string;
    readonly channelId: string;
    readonly ready: true;
    readonly lastSeen: number;
};
export type V2IdempotencyRequest = {
    senderRef: string;
    clientRequestId: string;
    attemptId: string;
    payload: unknown;
};
export type V2IdempotencyRecord = {
    readonly key: string;
    readonly sessionId: string;
    readonly leafId: string | null;
    readonly senderRef: string;
    readonly clientRequestId: string;
    readonly fingerprint: string | null;
    status: V2IdempotencyStatus;
    attemptId?: string;
    rejectCode?: string;
    retryable?: boolean;
    messageId?: string;
    groupId?: string;
    touchedAt: number;
};
type Clock = () => number;
export type V2SessionStateOptions = {
    sessionId: string;
    leafId: string | null;
    maxEntries?: number;
    ttlMs?: number;
    clock?: Clock;
};
type BeginResult = {
    kind: "new" | "retry";
    record: V2IdempotencyRecord;
} | {
    kind: "replay";
    record: V2IdempotencyRecord;
} | {
    kind: "conflict";
    record: V2IdempotencyRecord;
};
export declare class V2SessionState {
    private sessionIdValue;
    private leafIdValue;
    private readonly maxEntries;
    private readonly ttlMs;
    private readonly clock;
    private readonly channels;
    private readonly records;
    private readonly attempts;
    constructor(options: V2SessionStateOptions);
    get sessionId(): string;
    get leafId(): string | null;
    setScope(sessionId: string, leafId: string | null): void;
    hello(senderRef: string, channelId: string): V2ChannelState;
    touch(senderRef: string, channelId: string): V2ChannelState | undefined;
    get(senderRef: string, channelId: string): V2ChannelState | undefined;
    removeChannel(senderRef: string, channelId: string): void;
    removeOwner(senderRef: string): void;
    begin(request: V2IdempotencyRequest): BeginResult;
    update(key: string, status: V2IdempotencyStatus, details?: {
        messageId?: string;
        groupId?: string;
    }): V2IdempotencyRecord | undefined;
    rememberUnknownDelivery(key: string): V2IdempotencyRecord | undefined;
    getRecord(key: string): V2IdempotencyRecord | undefined;
    findByClientRequest(senderRef: string, clientRequestId: string): V2IdempotencyRecord | undefined;
    reject(key: string, attemptId: string, code: string, retryable: boolean): V2IdempotencyRecord | undefined;
    markCancelled(key: string): V2IdempotencyRecord | undefined;
    /** 停止本轮时撤回：插入后记为未知的消息也可结清，已开始或已提交的不能改写。 */
    markWithdrawn(key: string): V2IdempotencyRecord | undefined;
    markCancelledByClientRequest(senderRef: string, clientRequestId: string): V2IdempotencyRecord | undefined;
    forget(key: string): boolean;
    snapshot(): {
        channels: V2ChannelState[];
        records: V2IdempotencyRecord[];
    };
    private prune;
    private pruneCapacity;
    private recordKey;
    private channelKey;
    private assertId;
}
export declare function fingerprintV2Payload(value: unknown): string;
export {};
