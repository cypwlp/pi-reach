import type { TimelineEvent } from "../protocol/v2/index.js";
import type { Correlation } from "./runtime.js";
/** 待持久化的 marker 只在正式事件可恢复后发布；SDK 轮次边界负责完成剩余发布。 */
export declare class TimelinePublications {
    private readonly onPublished;
    private revision;
    private readonly pending;
    private readonly published;
    /** 同一批次只保留一个已登记宏任务；重复 defer 复用该批次，恢复次数不随登记次数增长。 */
    private scheduled;
    constructor(onPublished: (event: TimelineEvent, correlation: Correlation) => void);
    reset(): void;
    events(): readonly TimelineEvent[];
    publish(event: TimelineEvent, correlation: Correlation): void;
    defer(markerId: string, correlation: Correlation, recover: () => readonly TimelineEvent[], markerVisible: () => boolean): void;
    /** 显式边界：取消同批宏任务并立即恢复一次，避免无进展时又跑同一次恢复。 */
    flush(recover: () => readonly TimelineEvent[]): void;
    private scheduleDrain;
    private cancelScheduled;
    private drain;
}
