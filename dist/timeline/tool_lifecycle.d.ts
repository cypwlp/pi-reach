import type { SessionManager } from "@earendil-works/pi-coding-agent";
import type { ToolRef, ToolSummary } from "../vendor/protocol/session/index.js";
import { type JsonValue, type TimelineEvent, type TimelinePartial } from "../protocol/v2/index.js";
export type ToolCallDetails = Readonly<{
    tool: string;
    summary: ToolSummary;
    toolRef: ToolRef;
}>;
type ToolContext<T> = Readonly<{
    groupId: string;
    correlation: T;
    callEntryId: string;
}>;
export type ToolAssociation<T> = ToolContext<T> & ToolCallDetails;
type SessionEntry = ReturnType<SessionManager["getBranch"]>[number];
/** 非工具系统事件沿用原有 JSON 投影；工具路径不调用此函数。 */
export declare function jsonValue(value: unknown): JsonValue;
export declare function nativeToolCalls(content: unknown): Array<{
    id: string;
    tool: string;
    args: unknown;
}>;
/** 与 runtime marker 扫描一致：透明 custom 可跨过，其他 entry 是硬边界。 */
export declare function assistantCallEntries(branch: readonly SessionEntry[]): Map<string, string>;
/** 只复制小摘要与稳定引用，不保留完整参数或结果。 */
export declare function recoverToolCalls(branch: readonly SessionEntry[], cwd?: string): Map<string, ToolCallDetails>;
export declare function toolTimelineEvent(base: Pick<TimelineEvent, "event_id" | "session_id" | "leaf_id" | "timestamp">, groupId: string, message: {
    toolCallId?: string;
    toolName?: string;
    args?: unknown;
    content?: unknown;
    isError?: boolean;
    errorMessage?: string;
}, call?: ToolCallDetails): TimelineEvent;
export declare function toolPartial<T>(toolCallId: string, association: ToolAssociation<T>, scope: {
    sessionId: string;
    leafId: string | null;
}, result?: unknown, preparing?: boolean): TimelinePartial;
export declare class ToolLifecycleTracker<T> {
    private readonly cwd;
    private readonly associations;
    /** 当前会话的工作目录，用于把摘要路径显示为相对路径。 */
    constructor(cwd?: () => string | undefined);
    clear(): void;
    get(toolCallId: string): ToolAssociation<T> | undefined;
    find(ref: ToolRef): ToolAssociation<T> | undefined;
    complete(toolCallId: string, ref?: ToolRef): void;
    indexAssistantContent(content: unknown, context: ToolContext<T>): void;
    start(toolCallId: string, toolName: string, args: unknown, fallback?: ToolContext<T>): ToolAssociation<T> | null;
}
export {};
