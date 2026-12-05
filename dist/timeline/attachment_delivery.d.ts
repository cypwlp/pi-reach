import type { SessionManager } from "@earendil-works/pi-coding-agent";
import { AttachmentStore } from "../attachments/store.js";
import type { ClientFrame, ServerFrame } from "../protocol/v2/index.js";
import type { Correlation, TimelineRuntime, TimelineStarted } from "./runtime.js";
export declare const MAX_ATTACHMENT_DELIVERY_RECORDS = 4096;
export declare const MAX_ATTACHMENT_DELIVERY_BYTES: number;
type Frame = Extract<ClientFrame, {
    type: "user_message";
}>;
export type AttachmentReplay = {
    status: "unknown_delivery";
} | {
    status: "committed";
    messageId: string;
    groupId?: string;
} | "conflict" | null;
export declare function attachmentReplayFrames(frame: Frame, query: ((frame: Frame) => AttachmentReplay) | undefined, sessionId: string, leafId: string | null): ServerFrame[] | null;
/** 与 store 同寿命；保护记录不逐出，耗尽预算后拒绝新请求而非允许重复投递。 */
export declare class AttachmentDelivery {
    readonly store: AttachmentStore;
    private readonly journal;
    private journalBytes;
    constructor(store: AttachmentStore);
    replay(frame: Frame, ownerId: string, manager: SessionManager, runtime: TimelineRuntime): AttachmentReplay;
    status(ownerId: string, clientRequestId: string, manager: SessionManager, runtime: TimelineRuntime): AttachmentReplay;
    prepare(frame: Frame, ownerId: string, manager: SessionManager, runtime: TimelineRuntime): {
        content: string;
        payload: {
            text: string;
            attachment_ids: string[];
            attachment_metadata: {
                version: 1;
                client_request_id: string;
                sender_ref: string;
                text: string;
                attachments: {
                    attachment_id: string;
                    file_name: string;
                    mime_type: string;
                    byte_length: number;
                    sha256: string;
                    preview?: {
                        mime_type: "image/jpeg";
                        data: string;
                        byte_length: number;
                        width: number;
                        height: number;
                    } | undefined;
                }[];
            };
            display_text: string;
            on_release: () => void;
        };
    } | null;
    beforeSend(correlation: Correlation, manager: SessionManager): void;
    started(started: TimelineStarted, manager: SessionManager, runtime: TimelineRuntime): TimelineStarted;
    reset(): void;
    private prepared;
    private release;
    private nativeMetadata;
    private recordBytes;
    private find;
    private key;
    private fingerprint;
}
export {};
