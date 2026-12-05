import { AttachmentStoreError } from "../attachments/store.js";
import { UserDeliveryQueue, } from "./user_delivery.js";
/**
 * Pi 自己的消息 schema 限制单个 text block <= 1 MiB，超过会在 SDK 内部抛 Zod 错误，
 * 且该异常发生在异步管线里，会直接把 Pi 进程打崩。这里提前用同一上限拒绝，
 * 让 PWA 收到可读的拒绝而不是断线。
 */
const MAX_USER_TEXT_CHARS = 1024 * 1024;
const MAX_USER_PAYLOAD_BYTES = 3 * 1024 * 1024;
function oversized(frame) {
    if (frame.text.length > MAX_USER_TEXT_CHARS)
        return true;
    const images = frame.images ?? [];
    let bytes = frame.text.length;
    for (const image of images)
        bytes += image.data.length;
    return bytes > MAX_USER_PAYLOAD_BYTES;
}
function preparationRejection(error) {
    if (error instanceof AttachmentStoreError) {
        if (error.code === "busy" || error.code === "no_space") {
            return { kind: "rejected", code: "unavailable", retryable: error.retryable };
        }
        // Store 的 io_error 也包含已丢失原件，缺少更强证据时不能把它当作可重试暂态。
        return { kind: "rejected", code: error.code === "io_error" ? "unavailable" : "invalid_target", retryable: false };
    }
    return { kind: "rejected", code: "unavailable", retryable: false };
}
export class UserDeliveryBinding {
    options;
    queue;
    constructor(options) {
        this.options = options;
        this.queue = new UserDeliveryQueue({
            isIdle: options.isIdle,
            isCurrent: (scope) => this.isCurrent(scope),
            send: (content, correlation, sendOptions) => this.send(content, correlation, sendOptions),
            onUnknownDelivery: (scope) => this.sendScope(scope, scope.service.unknownDelivery(scope.clientRequestId)),
            onQueueChanged: (scope) => this.sendSnapshot(scope),
            canQueueItem: (scope, item) => scope.service.canQueueItem(item),
        });
    }
    submit(frame, correlation, scope) {
        // 超大消息直接拒绝：不能让 Pi 的 schema 异常冒到进程层（会崩溃）。
        if (oversized(frame))
            return { kind: "rejected", code: "invalid_target", retryable: false };
        if (frame.attachment_ids && frame.streaming_behavior === "steer")
            return "conflict";
        if (frame.streaming_behavior === "steer")
            return this.sendSteer(messageContent(frame), correlation);
        // 尚无可投递的 Pi 上下文：未入队也未调用 SDK，属于可重试的确定拒绝而非未知。
        if (!this.options.canAcceptNormal())
            return { kind: "rejected", code: "unavailable", retryable: true };
        if (frame.attachment_ids) {
            if (!this.options.prepareAttachment)
                return "conflict";
            let prepared;
            // 只有准备阶段可证明未入队/未调用 SDK；enqueue、beforeSend 和 SDK 不在此 catch 中。
            try {
                prepared = this.options.prepareAttachment(frame, scope.ownerId);
            }
            catch (error) {
                return preparationRejection(error);
            }
            if (!prepared)
                return "rejected";
            const result = this.queue.enqueue(prepared.content, correlation, { ...scope, leafId: this.options.getCurrentLeafId() }, prepared.payload);
            if (result !== "queued" && result !== "duplicate")
                prepared.payload.on_release?.();
            return result;
        }
        return this.queue.enqueue(messageContent(frame), correlation, scope, messagePayload(frame));
    }
    snapshot(ownerId, service) {
        return service.queueSnapshot(this.queue.snapshot(ownerId, service));
    }
    lookup(ownerId, service, clientRequestId) {
        return this.queue.lookup(ownerId, service, clientRequestId);
    }
    clearQueued(ownerId, service, targetId) {
        return this.queue.clearQueued(ownerId, service, targetId).map((scope) => scope.clientRequestId);
    }
    steerQueued(ownerId, service, targetId) {
        // 未开始的插入已满时在调用 SDK 前拒绝，排队项留在队列中，PWA 可稍后重试。
        if (this.options.getTimeline()?.canExpectSteer() === false)
            return { kind: "busy" };
        return this.queue.steer(ownerId, service, targetId);
    }
    /** 停止本轮后撤回排队与未开始的插入：取消回执先于快照，PWA 直接结清并把内容放回输入框。 */
    withdrawAfterCancel(steersCleared) {
        const withdrawn = this.queue.withdrawAfterCancel(steersCleared);
        const owners = new Map();
        for (const { scope, correlation, steered } of withdrawn) {
            // SDK 已清空插入队列，留下的登记会被之后相同内容的消息误取。
            if (steered)
                this.options.getTimeline()?.discardSteer(correlation);
            this.sendScope(scope, scope.service.withdrawn(scope.clientRequestId));
            owners.set(`${scope.ownerId}\n${scope.service.sessionId}`, scope);
        }
        for (const scope of owners.values())
            this.sendSnapshot(scope);
    }
    onStarted(started) {
        if (started.role !== "user")
            return;
        const scope = this.queue.onUserStarted(started);
        if (!scope)
            return;
        this.sendScope(scope, scope.service.started(started));
        this.sendSnapshot(scope);
    }
    onPublished(event, correlation) {
        if (event.kind !== "user")
            return;
        const scope = this.queue.onUserPublished(event, correlation);
        if (scope)
            this.sendScope(scope, scope.service.commit(scope.clientRequestId, event.event_id, event.group_id));
    }
    clearOwner(ownerId, service) {
        this.queue.clearOwner(ownerId, service);
    }
    clearAll() {
        this.queue.clearAll();
    }
    scheduleDrain() {
        this.queue.scheduleDrain();
    }
    sendSteer(content, correlation) {
        try {
            this.send(content, correlation, { deliverAs: "steer" });
            return true;
        }
        catch {
            return false;
        }
    }
    send(content, correlation, options) {
        const pi = this.options.getPi();
        if (!pi)
            throw new Error("Pi API is unavailable");
        const send = () => {
            this.options.beforeSend?.(correlation);
            pi.sendUserMessage(content, options);
        };
        const timeline = this.options.getTimeline();
        // 只有排队插入带投递令牌需要回执；直接 steer 帧按未知投递处理，无需登记。
        const steer = timeline !== null && options?.deliverAs === "steer" && correlation.deliveryToken !== undefined;
        if (steer)
            timeline.expectSteer(content, correlation);
        try {
            if (timeline)
                timeline.runWithCorrelation(correlation, send);
            else
                send();
        }
        catch (error) {
            if (steer)
                timeline.discardSteer(correlation);
            throw error;
        }
    }
    isCurrent(scope) {
        const target = this.options.findTarget(scope.ownerId);
        return target?.service === scope.service
            && target.sessionId === scope.sessionId
            && this.options.getCurrentSessionId() === scope.sessionId
            && this.options.getCurrentLeafId() === scope.leafId;
    }
    sendSnapshot(scope) {
        if (this.isCurrent(scope))
            this.options.sendFrames(scope.ownerId, this.snapshot(scope.ownerId, scope.service));
    }
    sendScope(scope, frames) {
        if (this.isCurrent(scope))
            this.options.sendFrames(scope.ownerId, frames);
    }
}
function messageContent(frame) {
    if (!frame.images?.length)
        return frame.text;
    return [
        ...frame.images.map((image) => ({ type: "image", data: image.data, mimeType: image.mime })),
        { type: "text", text: frame.text },
    ];
}
function messagePayload(frame) {
    return {
        text: frame.text,
        ...(frame.images?.length ? { images: frame.images.map((image) => ({ ...image })) } : {}),
    };
}
//# sourceMappingURL=user_delivery_binding.js.map