import { createHash } from "node:crypto";
import { MAX_FRAGMENT_BYTES, TOOL_DETAIL_LEASE_MS } from "../vendor/protocol/session/index.js";
import { toolDetailStore } from "./tool_detail_store.js";
/** 详情独立于正式发布/发送门禁；每次更新都是完整替换快照。 */
export class ToolDetailService {
    runtime;
    valid;
    send;
    subscriptions = new Map();
    constructor(runtime, valid, send) {
        this.runtime = runtime;
        this.valid = valid;
        this.send = send;
    }
    open(request) {
        this.closeChannel(request.channel_id);
        const subscription = { request, revision: 0, unwatch: () => { }, timer: null };
        if (!toolDetailStore.acquire(subscription))
            return [this.error(subscription, "busy", true, true)];
        this.subscriptions.set(request.channel_id, subscription);
        subscription.unwatch = toolDetailStore.watch(this.runtime.detailKey(request.tool_ref), () => this.deliver(subscription, this.snapshot(subscription)));
        this.renew(request.channel_id);
        const frames = this.snapshot(subscription);
        if (!this.send)
            return frames;
        this.deliver(subscription, frames);
        return [];
    }
    deliver(subscription, frames) {
        if (!this.send)
            return;
        for (const frame of frames) {
            if (this.send(frame))
                continue;
            this.send(this.error(subscription, "busy", true, true));
            this.closeChannel(subscription.request.channel_id);
            break;
        }
    }
    close(channelId, id) {
        if (this.subscriptions.get(channelId)?.request.id === id)
            this.closeChannel(channelId);
    }
    closeChannel(channelId) {
        const subscription = this.subscriptions.get(channelId);
        if (!subscription)
            return;
        this.subscriptions.delete(channelId);
        if (subscription.timer)
            clearTimeout(subscription.timer);
        subscription.unwatch();
        toolDetailStore.release(subscription);
    }
    dispose() { for (const channelId of this.subscriptions.keys())
        this.closeChannel(channelId); }
    renew(channelId) {
        const subscription = this.subscriptions.get(channelId);
        if (!subscription)
            return;
        if (subscription.timer)
            clearTimeout(subscription.timer);
        subscription.timer = setTimeout(() => this.closeChannel(channelId), TOOL_DETAIL_LEASE_MS);
        subscription.timer.unref?.();
    }
    snapshot(subscription) {
        const request = subscription.request;
        subscription.revision += 1;
        if (!this.valid(request)) {
            this.closeChannel(request.channel_id);
            return [this.error(subscription, "cancelled", true, false)];
        }
        const result = this.runtime.details(request.tool_ref, request.group_id);
        if (!("content" in result)) {
            if (result.terminal)
                this.closeChannel(request.channel_id);
            return [this.error(subscription, result.code, result.terminal, !result.terminal)];
        }
        const bytes = Buffer.from(JSON.stringify(result.content), "utf8");
        const digest = createHash("sha256").update(bytes).digest("hex");
        const frames = [];
        for (let offset = 0, index = 0; offset < bytes.length; offset += MAX_FRAGMENT_BYTES, index += 1) {
            const chunk = bytes.subarray(offset, offset + MAX_FRAGMENT_BYTES);
            const final = offset + chunk.length >= bytes.length;
            frames.push({ ...this.base(subscription), type: "tool_details_chunk", index, data_base64: chunk.toString("base64"),
                ...(final ? { final: true, total_bytes: bytes.length, sha256: digest } : { final: false }) });
        }
        if (result.content.source === "session")
            this.closeChannel(request.channel_id);
        return frames;
    }
    base(subscription) {
        const frame = subscription.request;
        return { protocol_version: 2, target_channel_id: frame.channel_id, in_reply_to: frame.id,
            session_id: frame.session_id, leaf_id: frame.leaf_id, group_id: frame.group_id, tool_ref: frame.tool_ref,
            revision: Math.max(1, subscription.revision) };
    }
    error(subscription, code, terminal, retryable) {
        return { ...this.base(subscription), type: "tool_details_error", code, terminal, retryable };
    }
}
//# sourceMappingURL=tool_detail_service.js.map