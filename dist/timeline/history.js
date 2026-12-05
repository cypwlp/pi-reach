import { encodeServerFrameV2, getUtf8ByteLengthV2, LEGACY_SESSION_SYNC_LIMIT, MAX_FRAGMENT_DECODE_BYTES, MAX_HISTORY_CHUNK_BYTES, MAX_SESSION_SYNC_LIMIT, MAX_WINDOW_DECODE_BYTES, TimelineEventSchema, } from "../protocol/v2/index.js";
const DEFAULT_EVENTS_PER_PAGE = LEGACY_SESSION_SYNC_LIMIT;
export class TimelineHistoryPager {
    sessionManager;
    recoverFn;
    constructor(sessionManager, recoverFn) {
        this.sessionManager = sessionManager;
        this.recoverFn = recoverFn;
    }
    sync(request) {
        const invalidRequest = this.validateRequest(request);
        if (invalidRequest)
            return [invalidRequest];
        const snapshot = this.captureSnapshot();
        if (!snapshot)
            return [this.protocolError(request, "reset_required", "session has no current snapshot head")];
        const initialScopeMismatch = this.snapshotInvalidReason(snapshot, request.leafId);
        if (initialScopeMismatch)
            return [this.reset(request, initialScopeMismatch)];
        let records;
        try {
            records = this.recoverRecords(snapshot);
        }
        catch {
            return [this.protocolError(request, "internal_error", "history recovery failed")];
        }
        const changed = this.snapshotInvalidReason(snapshot, request.leafId);
        if (changed)
            return [this.reset(request, changed)];
        const headSeq = records.length;
        const before = request.before ?? headSeq + 1;
        if (before > headSeq + 1)
            return [this.protocolError(request, "invalid_cursor", "history boundary is beyond the current head")];
        const window = this.selectWindow(records, before, request.limit ?? DEFAULT_EVENTS_PER_PAGE);
        if (window.kind === "error")
            return [this.protocolError(request, "too_large", window.message)];
        const nextBefore = window.records[0]?.event.event_seq;
        const eos = window.records.length === 0 || nextBefore === 1;
        try {
            return this.fragmentWindow(request, snapshot, window.records, eos ? undefined : nextBefore);
        }
        catch (error) {
            return [this.protocolError(request, "too_large", error instanceof Error ? error.message : "history chunk construction failed")];
        }
    }
    validateRequest(request) {
        if (request.before !== null && (!Number.isSafeInteger(request.before) || request.before < 1))
            return this.protocolError(request, "invalid_cursor", "history boundary must be a positive safe integer or null");
        if (request.limit !== undefined && (!Number.isInteger(request.limit) || request.limit < 1 || request.limit > MAX_SESSION_SYNC_LIMIT))
            return this.protocolError(request, "invalid_cursor", `history limit must be an integer from 1 through ${MAX_SESSION_SYNC_LIMIT}`);
        return null;
    }
    captureSnapshot() {
        const sessionId = this.sessionManager.getSessionId();
        const leafId = this.sessionManager.getLeafId() ?? null;
        const branch = this.sessionManager.getBranch();
        if (branch.length > 0 && branch.at(-1)?.id !== leafId)
            return null;
        return { sessionId, leafId, branchEntryIds: branch.map((entry) => entry.id) };
    }
    snapshotInvalidReason(snapshot, requestedLeafId) {
        if (this.sessionManager.getSessionId() !== snapshot.sessionId)
            return "session_replaced";
        if (requestedLeafId !== snapshot.leafId)
            return "branch_changed";
        const currentLeafId = this.sessionManager.getLeafId() ?? null;
        if (currentLeafId !== snapshot.leafId)
            return "branch_changed";
        const currentIds = this.sessionManager.getBranch().map((entry) => entry.id);
        if (!sameIds(currentIds, snapshot.branchEntryIds))
            return "branch_changed";
        const frozenIds = snapshot.leafId === null ? currentIds : this.sessionManager.getBranch(snapshot.leafId).map((entry) => entry.id);
        return sameIds(frozenIds, snapshot.branchEntryIds) ? null : "branch_changed";
    }
    recoverRecords(snapshot) {
        const records = [];
        const eventIds = new Set();
        const sequences = new Set();
        for (const rawEvent of this.recoverFn(this.sessionManager)) {
            const parsed = TimelineEventSchema.safeParse(rawEvent);
            if (!parsed.success || parsed.data.event_seq === undefined)
                throw new Error("recovery returned an unsequenced timeline event");
            const event = parsed.data;
            if (event.session_id !== snapshot.sessionId || event.leaf_id !== snapshot.leafId)
                throw new Error("recovery returned an event outside the snapshot scope");
            if (eventIds.has(event.event_id) || sequences.has(event.event_seq))
                throw new Error("recovery returned duplicate timeline identity");
            eventIds.add(event.event_id);
            sequences.add(event.event_seq);
            records.push({ event, bytes: getUtf8ByteLengthV2(event) });
        }
        records.sort((left, right) => left.event.event_seq - right.event.event_seq);
        if (records.some((record, index) => record.event.event_seq !== index + 1))
            throw new Error("recovery returned a non-dense timeline sequence");
        return records;
    }
    selectWindow(records, before, limit) {
        const lower = Math.max(1, before - limit);
        const requested = records.filter((record) => record.event.event_seq >= lower && record.event.event_seq < before);
        const selected = [];
        let bytes = 0;
        for (let index = requested.length - 1; index >= 0; index -= 1) {
            const record = requested[index];
            if (record.bytes > MAX_WINDOW_DECODE_BYTES)
                return { kind: "error", message: `event ${record.event.event_id} exceeds ${MAX_WINDOW_DECODE_BYTES} bytes` };
            if (bytes + record.bytes > MAX_WINDOW_DECODE_BYTES)
                break;
            selected.unshift(record);
            bytes += record.bytes;
        }
        return { kind: "ok", records: selected };
    }
    fragmentWindow(request, snapshot, records, nextBefore) {
        const tailOverhead = this.finalFrameBytes(request, snapshot, { events: [], fragments: [] }, nextBefore) - this.nonFinalFrameBytes(request, snapshot, { events: [], fragments: [] });
        const items = [];
        for (const record of records) {
            const fullFrame = this.makeChunk(request, snapshot, { events: [record.event], fragments: [] }, true, nextBefore);
            if (getUtf8ByteLengthV2(fullFrame) <= MAX_HISTORY_CHUNK_BYTES) {
                items.push({ kind: "event", event: record.event });
                continue;
            }
            const encoded = new TextEncoder().encode(JSON.stringify(record.event));
            let index = 0;
            for (let offset = 0; offset < encoded.byteLength; offset += MAX_FRAGMENT_DECODE_BYTES) {
                const slice = encoded.slice(offset, offset + MAX_FRAGMENT_DECODE_BYTES);
                items.push({ kind: "fragment", eventId: record.event.event_id, index, dataBase64: Buffer.from(slice).toString("base64"), final: offset + slice.byteLength >= encoded.byteLength });
                index += 1;
            }
        }
        const payloads = [];
        let current = { events: [], fragments: [] };
        for (const item of items) {
            const repeatedFragment = item.kind === "fragment" && current.fragments.some((fragment) => fragment.event_id === item.eventId);
            const candidate = appendItem(current, item);
            if (!repeatedFragment && this.nonFinalFrameBytes(request, snapshot, candidate) + tailOverhead <= MAX_HISTORY_CHUNK_BYTES) {
                current = candidate;
                continue;
            }
            if (current.events.length === 0 && current.fragments.length === 0)
                throw new HistoryTooLargeError("history item cannot fit in a 512 KiB chunk");
            payloads.push(current);
            current = appendItem({ events: [], fragments: [] }, item);
        }
        if (current.events.length > 0 || current.fragments.length > 0 || payloads.length === 0)
            payloads.push(current);
        return payloads.map((payload, chunkIndex) => {
            const final = chunkIndex === payloads.length - 1;
            const frame = this.makeChunk(request, snapshot, payload, final, nextBefore, chunkIndex);
            if (getUtf8ByteLengthV2(frame) > MAX_HISTORY_CHUNK_BYTES)
                throw new HistoryTooLargeError("history chunk exceeds 512 KiB");
            encodeServerFrameV2(frame);
            return frame;
        });
    }
    makeChunk(request, snapshot, payload, final, nextBefore, chunkIndex = 0) {
        const tail = final ? nextBefore === undefined ? { final_chunk: true, eos: true } : { final_chunk: true, eos: false, next_before: nextBefore } : { final_chunk: false };
        return { protocol_version: 2, type: "session_history_chunk", target_channel_id: request.targetChannelId, in_reply_to: request.requestId, session_id: snapshot.sessionId, leaf_id: snapshot.leafId, chunk_index: chunkIndex, events: payload.events, fragments: payload.fragments, ...tail };
    }
    nonFinalFrameBytes(request, snapshot, payload) { return getUtf8ByteLengthV2(this.makeChunk(request, snapshot, payload, false, undefined)); }
    finalFrameBytes(request, snapshot, payload, nextBefore) { return getUtf8ByteLengthV2(this.makeChunk(request, snapshot, payload, true, nextBefore)); }
    protocolError(request, code, message) { return { protocol_version: 2, type: "protocol_error", target_channel_id: request.targetChannelId, in_reply_to: request.requestId, code, message }; }
    reset(request, reason) { return { protocol_version: 2, type: "reset", target_channel_id: request.targetChannelId, session_id: this.sessionManager.getSessionId(), leaf_id: this.sessionManager.getLeafId() ?? null, reason }; }
}
class HistoryTooLargeError extends Error {
    constructor(message) { super(message); this.name = "HistoryTooLargeError"; }
}
function sameIds(left, right) { return left.length === right.length && left.every((id, index) => id === right[index]); }
function appendItem(payload, item) { if (item.kind === "event")
    return { events: [...payload.events, item.event], fragments: [...payload.fragments] }; return { events: [...payload.events], fragments: [...payload.fragments, { event_id: item.eventId, index: item.index, data_base64: item.dataBase64, final: item.final }] }; }
//# sourceMappingURL=history.js.map