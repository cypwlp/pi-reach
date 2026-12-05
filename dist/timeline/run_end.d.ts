import { type MarkerV2, type TimelineEvent } from "../protocol/v2/index.js";
export type RunEndStatus = "complete" | "interrupted" | "error";
export type RunEndMarker = Extract<MarkerV2, {
    kind: "run_end";
}>;
/** 以本次运行最后一条 assistant 消息的 stopReason 决定结束状态；没有 assistant 输出即视为被中断。 */
export declare function runEndStatus(messages: readonly unknown[] | undefined): RunEndStatus;
export declare function runEndMarker(groupId: string, status: RunEndStatus): RunEndMarker;
export declare function isRunEndMarker(marker: MarkerV2): marker is RunEndMarker;
/** run_end 没有对应的 Pi 消息，marker 条目本身就是正式事件，时间取条目写入时间。 */
export declare function runEndEvent(marker: RunEndMarker, base: {
    event_id: string;
    session_id: string;
    leaf_id: string | null;
    timestamp: number;
}): TimelineEvent;
