import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { ClientFrame, ServerFrame, TimelineEvent } from "../protocol/v2/index.js";
import type { Correlation, TimelineRuntime, TimelineStarted } from "./runtime.js";
import { type UserDeliveryEnqueueResult, type UserDeliveryPayload, type UserDeliveryScopeInput, type UserDeliverySteerResult } from "./user_delivery.js";
import type { TimelineV2Service } from "./v2_service.js";
type UserMessageFrame = Extract<ClientFrame, {
    type: "user_message";
}>;
export type UserDeliveryRejection = {
    kind: "rejected";
    code: "invalid_target" | "unavailable" | "queue_full";
    retryable: boolean;
};
export type UserDeliveryTarget = {
    readonly service: TimelineV2Service;
    readonly sessionId: string;
    readonly leafId: string | null;
};
export type UserDeliveryBindingOptions = {
    isIdle: () => boolean;
    canAcceptNormal: () => boolean;
    getPi: () => ExtensionAPI | null;
    getTimeline: () => TimelineRuntime | null;
    getCurrentSessionId: () => string | null;
    getCurrentLeafId: () => string | null;
    findTarget: (ownerId: string) => UserDeliveryTarget | null;
    sendFrames: (ownerId: string, frames: readonly ServerFrame[]) => void;
    prepareAttachment?: (frame: UserMessageFrame, ownerId: string) => {
        content: string;
        payload: UserDeliveryPayload;
    } | null;
    beforeSend?: (correlation: Correlation) => void;
};
export declare class UserDeliveryBinding {
    private readonly options;
    private readonly queue;
    constructor(options: UserDeliveryBindingOptions);
    submit(frame: UserMessageFrame, correlation: Correlation, scope: UserDeliveryScopeInput): UserDeliveryEnqueueResult | UserDeliveryRejection | true;
    snapshot(ownerId: string, service: TimelineV2Service): ServerFrame[];
    lookup(ownerId: string, service: TimelineV2Service, clientRequestId: string): "queued" | "in_flight" | null;
    clearQueued(ownerId: string, service: TimelineV2Service, targetId?: string): string[];
    steerQueued(ownerId: string, service: TimelineV2Service, targetId: string): UserDeliverySteerResult;
    /** 停止本轮后撤回排队与未开始的插入：取消回执先于快照，PWA 直接结清并把内容放回输入框。 */
    withdrawAfterCancel(steersCleared: boolean): void;
    onStarted(started: TimelineStarted): void;
    onPublished(event: TimelineEvent, correlation: Correlation): void;
    clearOwner(ownerId: string, service?: TimelineV2Service): void;
    clearAll(): void;
    scheduleDrain(): void;
    private sendSteer;
    private send;
    private isCurrent;
    private sendSnapshot;
    private sendScope;
}
export {};
