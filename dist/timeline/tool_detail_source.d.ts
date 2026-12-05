import type { SessionManager } from "@earendil-works/pi-coding-agent";
import { type ToolDetailsContent, type ToolRef } from "../vendor/protocol/session/index.js";
export type DetailResult = {
    content: ToolDetailsContent;
} | {
    code: "not_found" | "unavailable" | "too_large";
    terminal: boolean;
};
/** 只读当前真实原生分支；不查文件、不执行工具、不缓存最终结果。 */
export declare function sessionToolDetails(manager: SessionManager, ref: ToolRef): DetailResult;
