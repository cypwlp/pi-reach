import { type ToolDetailsContent } from "../vendor/protocol/session/index.js";
export declare const TOOL_DETAIL_UPDATE_INTERVAL_MS = 100;
export declare function previewContent(base: Pick<ToolDetailsContent, "tool_ref" | "tool" | "status">, args: unknown, result?: unknown): ToolDetailsContent;
export declare class ToolDetailStore {
    private readonly previews;
    private readonly watchers;
    private readonly subscriptions;
    private readonly notificationTimes;
    private readonly notificationTimers;
    private bytes;
    get stats(): {
        count: number;
        bytes: number;
        subscriptions: number;
    };
    acquire(token: object): boolean;
    release(token: object): void;
    watch(key: string, listener: () => void): () => void;
    get(key: string): ToolDetailsContent | undefined;
    put(key: string, content: ToolDetailsContent): void;
    remove(key: string, notify?: boolean): void;
    clearPrefix(prefix: string): void;
    notify(key: string, immediate?: boolean): void;
    private cancelNotification;
}
/** 所有 Owner/service/runtime 共用同一资源账目。 */
export declare const toolDetailStore: ToolDetailStore;
