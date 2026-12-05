import type { SessionManager } from "@earendil-works/pi-coding-agent";
import { type ClientFrame, type ServerFrame, type TimelineEvent, type TimelinePartial } from "../protocol/v2/index.js";
import { type AttachmentReplay } from "./attachment_delivery.js";
import type { Correlation, TimelineRuntime, TimelineStarted } from "./runtime.js";
import type { UserDeliveryRejection } from "./user_delivery_binding.js";
export type V2ActionFrame = Extract<ClientFrame, {
    type: "session_new" | "session_compact" | "model_set" | "thinking_set";
}>;
export type V2ServiceOptions = {
    sessionManager: SessionManager;
    senderRef: string;
    extensionVersion: string;
    runtime: TimelineRuntime;
    onUserMessage: (frame: Extract<ClientFrame, {
        type: "user_message";
    }>, correlation: Correlation) => boolean | "queued" | "duplicate" | "conflict" | "rejected" | UserDeliveryRejection;
    onAttachmentReplay?: (frame: Extract<ClientFrame, {
        type: "user_message";
    }>) => AttachmentReplay;
    onAttachmentStatus?: (clientRequestId: string) => AttachmentReplay;
    onDeliveryStage?: (clientRequestId: string) => "queued" | "in_flight" | null;
    onToolDetailFrame?: (frame: ServerFrame) => boolean;
    onCancel?: () => boolean;
    onAction?: (frame: V2ActionFrame) => void;
    onQueueSnapshot?: () => ServerFrame[];
    onQueuedMessageClear?: (targetId?: string) => string[];
    onQueuedMessageSteer?: (targetId: string) => "sent" | "unknown_delivery" | "missing" | "busy";
    onListModels?: () => Pick<Extract<ServerFrame, {
        type: "models_list";
    }>, "models" | "current" | "thinking_level">;
};
export type V2Broadcast = Extract<ServerFrame, {
    type: "timeline_event" | "timeline_partial" | "timeline_event_fragment";
}>;
type QueuedMessageItem = Extract<ServerFrame, {
    type: "queued_message_state";
}>["items"][number];
export declare class TimelineV2Service {
    private readonly state;
    private readonly pager;
    private readonly requestScope;
    private readonly sessionManager;
    private readonly senderRef;
    private readonly extensionVersion;
    private readonly runtime;
    private readonly options;
    private readonly requestChannels;
    private readonly detailChannels;
    private readonly details;
    constructor(options: V2ServiceOptions);
    get sessionId(): string;
    get leafId(): string | null;
    canQueueItem(item: QueuedMessageItem): boolean;
    queueSnapshot(items: readonly QueuedMessageItem[]): ServerFrame[];
    dispose(): void;
    reset(reason: "branch_changed" | "session_replaced"): ServerFrame[];
    refreshScope(): boolean;
    handle(frame: ClientFrame): ServerFrame[];
    started(started: TimelineStarted): ServerFrame[];
    commit(clientRequestId: string, messageId: string, groupId?: string): ServerFrame[];
    /** 停止本轮时撤回的排队或未开始的插入：回执沿用原投递请求，PWA 据此结清并回填草稿。 */
    withdrawn(clientRequestId: string): ServerFrame[];
    canDrain(clientRequestId: string): boolean;
    unknownDelivery(clientRequestId: string): ServerFrame[];
    partial(partial: TimelinePartial): V2Broadcast | null;
    partialFrames(partial: TimelinePartial): V2Broadcast[];
    private summaryChannels;
    publish(event: TimelineEvent): V2Broadcast | null;
    publishFrames(event: TimelineEvent): V2Broadcast[];
    private ready;
    private handleExtensionInfo;
    private handleHistory;
    private handlePing;
    private handleQueuedMessageClear;
    private handleQueuedMessageSteer;
    private handleCancel;
    private handleObserved;
    private handleUserMessage;
    private replay;
    private status;
    private handleStatusRequest;
    private statusReply;
    private handleListModels;
    private handleAction;
    private requireReady;
    validateRequest(frame: ClientFrame): ServerFrame | null;
    private ensureReady;
    private currentQueueSnapshot;
    private queueFrame;
    private frameBytes;
    private terminateQueuedRequest;
    private direct;
    private error;
    private findRecord;
}
export {};
