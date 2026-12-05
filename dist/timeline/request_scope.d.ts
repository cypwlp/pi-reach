import type { SessionManager } from "@earendil-works/pi-coding-agent";
import type { ServerFrame } from "../protocol/v2/index.js";
type RequestScope = {
    sessionId?: string;
    leafId?: string | null;
};
type InvalidReason = "session_replaced" | "branch_changed";
/** 请求可引用 hello 后的同分支祖先；历史快照仍由 pager 独立严格校验。 */
export declare class TimelineRequestScope {
    private readonly sessionManager;
    private readonly channels;
    constructor(sessionManager: SessionManager);
    hello(channelId: string): void;
    invalidate(): void;
    resetFrame(channelId: string, reason: InvalidReason): ServerFrame;
    invalidReason(channelId: string, request: RequestScope): InvalidReason | null;
}
export {};
