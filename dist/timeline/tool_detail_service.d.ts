import { type ClientFrame, type ServerFrame } from "../vendor/protocol/session/index.js";
import type { TimelineRuntime } from "./runtime.js";
type Open = Extract<ClientFrame, {
    type: "tool_details_open";
}>;
/** 详情独立于正式发布/发送门禁；每次更新都是完整替换快照。 */
export declare class ToolDetailService {
    private readonly runtime;
    private readonly valid;
    private readonly send?;
    private readonly subscriptions;
    constructor(runtime: TimelineRuntime, valid: (frame: Open) => boolean, send?: ((frame: ServerFrame) => boolean) | undefined);
    open(request: Open): ServerFrame[];
    private deliver;
    close(channelId: string, id: string): void;
    closeChannel(channelId: string): void;
    dispose(): void;
    renew(channelId: string): void;
    private snapshot;
    private base;
    private error;
}
export {};
