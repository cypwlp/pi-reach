import { type AttachmentStoreTestHooks } from "./types.js";
export declare class DiskReservation {
    private readonly root;
    private readonly byteLength;
    private readonly floor;
    private readonly hooks;
    private readonly directory;
    private readonly path;
    private readonly record;
    private published;
    private allocationUnit;
    constructor(root: string, runtimeId: string, uploadId: string, byteLength: number, floor: bigint, hooks?: AttachmentStoreTestHooks);
    publish(): Promise<void>;
    private replace;
    private assertOwned;
    private totalRemaining;
    check(): Promise<void>;
    private available;
    reduce(remainingBytes: number): Promise<void>;
    remove(): Promise<void>;
}
