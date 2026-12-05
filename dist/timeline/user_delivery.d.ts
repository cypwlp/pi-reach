import type { AttachmentMetadata } from "../vendor/protocol/session/index.js";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { ServerFrame, TimelineEvent } from "../protocol/v2/index.js";
import type { Correlation, TimelineStarted } from "./runtime.js";
import type { TimelineV2Service } from "./v2_service.js";
export declare const USER_DELIVERY_START_TIMEOUT_MS = 30000;
export declare const MAX_USER_DELIVERY_ENTRIES = 32;
export declare const MAX_USER_DELIVERY_BYTES: number;
type UserMessageContent = Parameters<ExtensionAPI["sendUserMessage"]>[0];
type UserMessageOptions = Parameters<ExtensionAPI["sendUserMessage"]>[1];
export type QueuedMessageItem = Extract<ServerFrame, {
    type: "queued_message_state";
}>["items"][number];
export type UserDeliveryPayload = Readonly<{
    text: string;
    images?: readonly Readonly<{
        data: string;
        mime: string;
    }>[];
    attachment_ids?: readonly string[];
    attachment_metadata?: AttachmentMetadata;
    display_text?: string;
    /** 释放 queue 持有的附件展示/正文，不影响可能已投递的幂等保护。 */
    on_release?: () => void;
}>;
export type UserDeliveryScope = {
    readonly ownerId: string;
    readonly sessionId: string;
    readonly leafId: string | null;
    readonly service: TimelineV2Service;
    readonly clientRequestId: string;
    readonly deliveryToken: string;
};
export type UserDeliveryScopeInput = Omit<UserDeliveryScope, "deliveryToken">;
export type UserDeliveryEnqueueResult = "queued" | "duplicate" | "conflict" | "rejected" | false;
export type UserDeliverySteerResult = {
    kind: "sent";
    scope: UserDeliveryScope;
} | {
    kind: "unknown_delivery";
    scope: UserDeliveryScope;
} | {
    kind: "missing";
}
/** 尚未开始的插入已达上限：未调用 SDK，排队项保持不变。 */
 | {
    kind: "busy";
};
export type UserDeliveryWithdrawal = {
    readonly scope: UserDeliveryScope;
    readonly correlation: Correlation;
    readonly steered: boolean;
};
export type UserDeliveryQueueOptions = {
    isIdle: () => boolean;
    isCurrent: (scope: UserDeliveryScope) => boolean;
    send: (content: UserMessageContent, correlation: Correlation, options?: UserMessageOptions) => void;
    onUnknownDelivery: (scope: UserDeliveryScope) => void;
    onQueueChanged?: (scope: UserDeliveryScope) => void;
    canQueueItem?: (scope: UserDeliveryScopeInput, item: QueuedMessageItem) => boolean;
    clock?: () => number;
    startTimeoutMs?: number;
    maxEntries?: number;
    maxBytes?: number;
};
export declare class UserDeliveryQueue {
    private readonly isIdle;
    private readonly isCurrent;
    private readonly send;
    private readonly onUnknownDelivery;
    private readonly onQueueChanged?;
    private readonly canQueueItem;
    private readonly clock;
    private readonly startTimeoutMs;
    private readonly maxEntries;
    private readonly maxBytes;
    private readonly jobs;
    private queue;
    private lateTokens;
    private active;
    private scheduled;
    private queuedPayloadCount;
    private queuedPayloadBytes;
    constructor(options: UserDeliveryQueueOptions);
    enqueue(content: UserMessageContent, correlation: Correlation, scope: UserDeliveryScopeInput, payload?: UserDeliveryPayload): UserDeliveryEnqueueResult;
    snapshot(ownerId: string, service: TimelineV2Service): QueuedMessageItem[];
    lookup(ownerId: string, service: TimelineV2Service, clientRequestId: string): "queued" | "in_flight" | null;
    clearQueued(ownerId: string, service: TimelineV2Service, targetId?: string): UserDeliveryScope[];
    steer(ownerId: string, service: TimelineV2Service, targetId: string): UserDeliverySteerResult;
    /**
     * 停止本轮后撤回仍可编辑的排队消息，与 Pi 终端 Esc 把队列放回输入框一致，避免下一条接着开始新一轮。
     * includeSteered 表示 SDK 的插入队列已被清空，此时尚未开始的插入也不会再开始。
     */
    withdrawAfterCancel(includeSteered: boolean): UserDeliveryWithdrawal[];
    scheduleDrain(): void;
    onUserStarted(started: TimelineStarted): UserDeliveryScope | null;
    onUserPublished(event: TimelineEvent, correlation: Correlation): UserDeliveryScope | null;
    clearOwner(ownerId: string, service?: TimelineV2Service): void;
    clearAll(): void;
    private drain;
    /** 入队后 Pi 在 drain 前转忙：消息仍在排队，补发快照恢复可编辑。 */
    private withdrawDispatching;
    private startTimer;
    private failBeforeStart;
    private retainLateRecord;
    private clearWhere;
    private rescheduleAfterMutation;
    private findTarget;
    private matches;
    private followCurrentTip;
    private itemFor;
    private jobFor;
    private isCurrentScope;
    private releasePayload;
    private clearTimer;
    private remove;
    private notifyQueueChanged;
    private cancelScheduledDrain;
}
export {};
