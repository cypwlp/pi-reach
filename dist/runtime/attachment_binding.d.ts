import { AttachmentStore } from "../attachments/store.js";
import type { ClientFrame, ServerFrame } from "../protocol/v2/index.js";
import type { TimelineV2Service } from "../timeline/v2_service.js";
import { AttachmentDelivery } from "../timeline/attachment_delivery.js";
export declare class AttachmentRuntime {
    private readonly runtimeId;
    current: AttachmentDelivery | null;
    constructor(runtimeId: string);
    get(): AttachmentDelivery;
    reset(sessionId: string): void;
    close(): void;
}
export type AttachmentFrame = Extract<ClientFrame, {
    type: "attachment_capabilities_request" | "attachment_begin" | "attachment_chunk" | "attachment_finish" | "attachment_status_request" | "attachment_cancel" | "attachment_discard";
}>;
export declare function isAttachmentFrame(frame: ClientFrame): frame is AttachmentFrame;
export declare function handleAttachmentFrame(store: AttachmentStore, service: TimelineV2Service, ownerId: string, frame: AttachmentFrame): Promise<ServerFrame[]>;
