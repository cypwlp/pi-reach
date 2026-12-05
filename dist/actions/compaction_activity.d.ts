import type { ExtensionAPI, SessionEntry, SessionManager } from "@earendil-works/pi-coding-agent";
import type { ServerFrame } from "../protocol/v2/index.js";
type ActivityFrame = Extract<ServerFrame, {
    type: "compaction_activity";
}>;
/** Public hooks describe activity only; remote requests are settled by their own callbacks. */
export declare function registerCompactionActivity(pi: ExtensionAPI, broadcast: (frame: ActivityFrame) => void, publish: (entry: SessionEntry, manager: SessionManager) => void): void;
export {};
