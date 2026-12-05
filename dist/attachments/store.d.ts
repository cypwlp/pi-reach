import { type AttachmentDescriptor } from "../vendor/protocol/session/index.js";
import { type AttachmentBeginInput, type AttachmentScope, type AttachmentStoreOptions, type AttachmentUploadState } from "./types.js";
export { AttachmentStoreError } from "./types.js";
export type { AttachmentBeginInput, AttachmentScope, AttachmentStoreOptions, AttachmentStoreTestHooks, AttachmentUploadState, } from "./types.js";
export declare class AttachmentStore {
    private readonly options;
    private readonly root;
    private readonly floor;
    private uploads;
    private byAttachment;
    private readonly resources;
    private readonly metadataLimit;
    private readonly ownerPending;
    private readonly cleanups;
    private sessionId?;
    private lease?;
    private disposed;
    private disposing?;
    constructor(options: AttachmentStoreOptions);
    scopeFor(sessionId: string): string;
    resetScope(sessionId: string): void;
    private validScope;
    private checkScope;
    private key;
    private newUpload;
    private checkMetadataBudget;
    /** 仅测试观察数量，不包含路径、元信息或原始错误。 */
    debugCounts(): {
        records: number;
        attachments: number;
        resources: number;
        cleanups: number;
        pending: number;
    };
    private state;
    private enqueue;
    private get;
    private assertFile;
    private checkedState;
    begin(scope: AttachmentScope, input: AttachmentBeginInput): Promise<AttachmentUploadState>;
    write(scope: AttachmentScope, uploadId: string, offset: number, bytes: Uint8Array): Promise<AttachmentUploadState>;
    private compareChunk;
    finish(scope: AttachmentScope, uploadId: string): Promise<AttachmentUploadState>;
    status(scope: AttachmentScope, uploadId: string): Promise<AttachmentUploadState>;
    cancel(scope: AttachmentScope, uploadId: string): Promise<AttachmentUploadState>;
    discard(scope: AttachmentScope, attachmentId: string): Promise<"cancelled" | "retained">;
    resolve(scope: AttachmentScope, attachmentIds: readonly string[]): ReadonlyArray<{
        descriptor: AttachmentDescriptor;
        path: string;
    }>;
    retain(scope: AttachmentScope, attachmentIds: readonly string[]): void;
    private cleanup;
    private scheduleCleanup;
    dispose(): Promise<void>;
}
