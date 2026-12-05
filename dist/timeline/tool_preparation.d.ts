import type { ToolSummary } from "../vendor/protocol/session/index.js";
/** 参数生成期间的发布间隔：首帧立即发布，之后每个调用最多每 100ms 一帧，避免逐 token 刷帧。 */
export declare const TOOL_PREPARATION_THROTTLE_MS = 100;
export declare const TOOL_PREPARATION_STRING_CHARS = 512;
export type PreparingCall = Readonly<{
    id: string;
    tool: string;
    summary: ToolSummary;
}>;
/** 从 SDK 的 toolCall 内容块取出可发布的调用；ID 或名称尚未到达时返回 null，等后续增量补齐。 */
export declare function preparingCall(block: unknown, cwd?: string): PreparingCall | null;
/**
 * 模型生成工具调用期间的「准备中」发布节流。
 * 调用开始执行（或被关闭）后，其尚未发出的准备帧被丢弃，之后的准备更新也被忽略，
 * 不会让迟到的准备帧覆盖运行状态。
 */
export declare class ToolPreparation {
    private readonly publish;
    private readonly now;
    private readonly slots;
    private readonly closed;
    constructor(publish: (call: PreparingCall) => void, now?: () => number);
    isClosed(id: string): boolean;
    reopen(id: string): void;
    /** final 用于 toolcall_end：立即发布最终摘要，不再等待节流窗口。 */
    update(call: PreparingCall, final?: boolean): void;
    /** 开始执行：丢弃尚未发出的准备帧，此后忽略该调用的准备更新。 */
    close(id: string): void;
    /** 消息结束：未执行的调用不再有新参数，只停止计时，不阻止随后的执行开始。 */
    settle(): void;
    clear(): void;
    private emit;
    private cancel;
}
