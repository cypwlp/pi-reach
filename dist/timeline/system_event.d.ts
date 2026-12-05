import type { SessionManager } from "@earendil-works/pi-coding-agent";
import { type TimelineEvent } from "../protocol/v2/index.js";
import type { ConfirmedPublication } from "../files/publications.js";
type SessionEntry = ReturnType<SessionManager["getBranch"]>[number];
/** 系统记录的实时和历史投影共用同一入口。 */
export declare function systemTimelineEvent(entry: SessionEntry, manager: SessionManager, timestamp: number, markerType: string, publication?: ConfirmedPublication): TimelineEvent | null;
export {};
