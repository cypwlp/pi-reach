import type { MessageUpdateEvent, SessionManager, ToolExecutionEndEvent, ToolExecutionStartEvent, ToolExecutionUpdateEvent } from "@earendil-works/pi-coding-agent";
import { type JsonValue, type TimelineEvent, type TimelinePartial } from "../protocol/v2/index.js";
import type { ToolRef } from "../vendor/protocol/session/index.js";
import { type DetailResult } from "./tool_detail_source.js";
export declare const TIMELINE_MARKER: "pi-reach:timeline-v2";
type MessageRole = "user" | "assistant" | "toolResult";
export type Correlation = {
    /** 内部投递令牌只在内存回调链中流转，不写入 marker 或协议帧。 */
    deliveryToken?: string;
    clientRequestId?: string;
    channelId?: string;
    requestId?: string;
    origin: "pwa" | "extension" | "unknown";
    delivery: "normal" | "queued" | "unknown";
    senderRef?: string;
};
type SessionEntry = ReturnType<SessionManager["getBranch"]>[number];
export type TimelineStarted = {
    eventId: string;
    groupId: string;
    role: MessageRole;
    correlation: Correlation;
    blocks: JsonValue[];
};
export type TimelineRuntimeOptions = {
    onStarted?: (started: TimelineStarted) => void;
    prepareStarted?: (started: TimelineStarted, manager: SessionManager, runtime: TimelineRuntime) => TimelineStarted;
    onPublished?: (event: TimelineEvent, correlation: Correlation) => void;
    onPartial?: (partial: TimelinePartial, correlation: Correlation) => void;
};
export declare class TimelineRuntime {
    private readonly correlations;
    private readonly messageCorrelations;
    private readonly steers;
    /** 已有用户消息开始的 ALS 关联；之后同一 ALS 下开始的用户消息来自本轮插入或终端输入。 */
    private readonly startedUserCorrelations;
    private readonly pending;
    private readonly pendingByRole;
    private readonly publications;
    private readonly toolAssociations;
    private readonly toolPreparation;
    private readonly preparingContext;
    private readonly detailPrefix;
    private readonly toolPartialWatermarks;
    private sessionManager;
    private epoch;
    private activeGroupId;
    private active;
    private readonly onStarted?;
    private readonly onPartial?;
    private readonly prepareStarted?;
    constructor(options?: TimelineRuntimeOptions);
    attach(sessionManager: SessionManager): void;
    resetSession(sessionManager: SessionManager): void;
    private resetState;
    get sessionId(): string | null;
    /** 会话头记录的工作目录；工具摘要据此显示相对路径。 */
    private sessionCwd;
    get leafId(): string | null;
    get currentEpoch(): number;
    get currentGroupId(): string | null;
    getPublishedEvents(): readonly TimelineEvent[];
    getCorrelation(message: object): Correlation | undefined;
    publishSessionEntry(entry: SessionEntry, sessionManager: SessionManager): TimelineEvent | null;
    runWithCorrelation<T>(correlation: Correlation, callback: () => T): T;
    /** 登记即将以 steer 投递的用户消息；其 message_start 不在本次调用的 ALS 范围内。 */
    canExpectSteer(): boolean;
    expectSteer(content: unknown, correlation: Correlation): boolean;
    /** SDK 同步拒绝 steer 时撤销登记，避免遗留登记被后续相同内容的消息取走。 */
    discardSteer(correlation: Correlation): void;
    currentCorrelation(): Correlation | undefined;
    onAgentStart(): void;
    /** SDK 的 turn_end 发生在本轮消息持久化之后，接管异步 message_end 尚未完成的发布。 */
    onTurnEnd(sessionManager: SessionManager): void;
    /** 为本次运行的组写入 run_end marker，并在同组正式消息发布之后推送。 */
    onAgentEnd(messages?: readonly unknown[]): void;
    private clearPreparation;
    onMessageStart(message: unknown, sessionManager: SessionManager): TimelineStarted | null;
    onMessageUpdate(event: MessageUpdateEvent, sessionManager: SessionManager): void;
    /** 模型仍在生成调用：以准备中 partial 提前显示工具行，执行开始后由同一 partial_id 原位转为运行。 */
    private prepareTool;
    private publishPreparing;
    onMessageEnd(message: unknown, sessionManager: SessionManager): void;
    private deferConfirmedFiles;
    appendDeferredCustom(sessionManager: SessionManager, customType: string, data: unknown): string;
    /**
     * 只对仍可能补齐目标的 marker 保留 cutoff：被下一 marker、硬边界或角色不符终止的 marker
     * 不会再补齐，继续挡住后续正式事件只会让已可见内容永久滞后。
     */
    private recoverForPublication;
    private publicationCutoff;
    private publishWhenVisible;
    onToolExecutionStart(event: ToolExecutionStartEvent, sessionManager: SessionManager): void;
    onToolExecutionUpdate(event: ToolExecutionUpdateEvent, sessionManager: SessionManager): void;
    onToolExecutionEnd(event: ToolExecutionEndEvent, sessionManager: SessionManager): void;
    private publishToolPartial;
    detailKey(ref: ToolRef): string;
    details(ref: ToolRef, groupId: string): DetailResult;
    recover(sessionManager: SessionManager): TimelineEvent[];
    private findPending;
    private messageIdentity;
    private publishPartial;
    private correlationFor;
    private buildMarker;
    private parseMarker;
    private correlationFromMarker;
    private roleForMarker;
    /** recover 与发布门槛共用同一判定；只跨过透明 custom。 */
    private scanTargetAfterMarker;
    private toTimelineEvent;
    private asMessageRecord;
    private messageRole;
    private timestamp;
    /**
     * 历史里可能存着超过协议上限的消息（例如整份日志、base64）。
     * 校验失败会抛 ZodError 并终止进程，所以展示前按上限截断，而不是让整个会话无法打开。
     */
    private clampBlocks;
    private clampText;
    private assistantBlocks;
    private textFromContent;
    private nonEmpty;
}
export {};
