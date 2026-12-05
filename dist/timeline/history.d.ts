import type { SessionManager } from "@earendil-works/pi-coding-agent";
import { type ServerFrame, type TimelineEvent } from "../protocol/v2/index.js";
type RecoveryFn = (sessionManager: SessionManager) => readonly TimelineEvent[];
type HistorySyncRequest = {
    requestId: string;
    targetChannelId: string;
    leafId: string | null;
    before: number | null;
    limit?: number;
};
export type TimelineHistorySync = HistorySyncRequest;
export type TimelineHistoryRecovery = RecoveryFn;
export declare class TimelineHistoryPager {
    private readonly sessionManager;
    private readonly recoverFn;
    constructor(sessionManager: SessionManager, recoverFn: RecoveryFn);
    sync(request: HistorySyncRequest): ServerFrame[];
    private validateRequest;
    private captureSnapshot;
    private snapshotInvalidReason;
    private recoverRecords;
    private selectWindow;
    private fragmentWindow;
    private makeChunk;
    private nonFinalFrameBytes;
    private finalFrameBytes;
    private protocolError;
    private reset;
}
export {};
