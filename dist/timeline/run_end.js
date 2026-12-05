import { MarkerSchemaV2, TimelineEventSchema } from "../protocol/v2/index.js";
/** 以本次运行最后一条 assistant 消息的 stopReason 决定结束状态；没有 assistant 输出即视为被中断。 */
export function runEndStatus(messages) {
    const assistant = [...(messages ?? [])].reverse().find((message) => typeof message === "object" && message !== null && message.role === "assistant");
    if (!assistant)
        return "interrupted";
    if (assistant.stopReason === "error")
        return "error";
    if (assistant.stopReason === "aborted")
        return "interrupted";
    return "complete";
}
export function runEndMarker(groupId, status) {
    return MarkerSchemaV2.parse({ version: 2, group_id: groupId, kind: "run_end", status });
}
export function isRunEndMarker(marker) {
    return marker.kind === "run_end";
}
/** run_end 没有对应的 Pi 消息，marker 条目本身就是正式事件，时间取条目写入时间。 */
export function runEndEvent(marker, base) {
    return TimelineEventSchema.parse({ ...base, group_id: marker.group_id, kind: "run_end", status: marker.status });
}
//# sourceMappingURL=run_end.js.map