import type { Correlation } from "./runtime.js";
/**
 * 尚未开始的插入上限。steer 调用 SDK 后即释放投递队列容量，队列上限不能约束该数量，
 * 由调用方在投递前用 hasCapacity 拒绝，而不是淘汰仍有效的登记。
 */
export declare const MAX_EXPECTED_STEERS = 32;
/**
 * steer 只把消息放进 SDK 的 steering 队列，message_start 在本轮下一个边界才发出，
 * 此时 ALS 仍是发起本轮的请求；按内容先进先出取回插入时登记的关联，与 SDK 的投递顺序一致。
 */
export declare class SteerCorrelations {
    private expected;
    hasCapacity(): boolean;
    /** 已满时不登记并返回 false：调用方须先检查 hasCapacity，不能淘汰仍在等待开始的插入。 */
    expect(content: unknown, correlation: Correlation): boolean;
    take(content: unknown): Correlation | undefined;
    /** 撤销某次请求的登记：已在自身 ALS 内开始或 SDK 同步抛错时，不再参与内容匹配。 */
    discard(correlation: Correlation): void;
    clear(): void;
}
