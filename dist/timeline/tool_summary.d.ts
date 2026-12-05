import { type ToolSummary } from "../vendor/protocol/session/index.js";
/**
 * 摘要只用于展示：会话工作目录内的绝对路径改为相对路径，避免同一前缀在每一行重复；
 * 工作目录外与原本就是相对的路径保持原样，完整参数仍由按需详情提供。
 */
export declare function summaryPath(path: string, cwd: string | undefined): string;
/** 只读取已知摘要字段；绝不遍历参数正文或未知工具的参数树。 */
export declare function toolSummary(tool: string, args: unknown, cwd?: string): ToolSummary;
