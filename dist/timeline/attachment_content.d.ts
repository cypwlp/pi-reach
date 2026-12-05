import type { SessionManager } from "@earendil-works/pi-coding-agent";
import { type AttachmentMetadata } from "../vendor/protocol/session/index.js";
import type { ClientFrame, JsonValue, TimelineEvent } from "../protocol/v2/index.js";
export declare function userContentBlocks(content: unknown): JsonValue[];
export declare function userMessageIdempotencyPayload(frame: Extract<ClientFrame, {
    type: "user_message";
}>): unknown;
export declare function attachmentDisplay(metadata: AttachmentMetadata): string;
export declare function attachmentDisplayBlocks(metadata: AttachmentMetadata): {
    type: "text";
    text: string;
}[];
/** 旧 queue shape 只有一段文字；原文优先，完整名称由 sidecar 提供。 */
export declare function attachmentQueueDisplay(metadata: AttachmentMetadata): string;
export declare function attachmentContent(text: string, files: readonly {
    descriptor: AttachmentMetadata["attachments"][number];
    path: string;
}[]): string;
/** 仅关联当前 branch 中先于 binding 的合法元信息；路径从不进入展示投影。 */
export declare function attachmentRecords(manager: SessionManager): Map<string, AttachmentMetadata>;
export declare function normalizeAttachmentEvents(events: TimelineEvent[], manager: SessionManager): TimelineEvent[];
