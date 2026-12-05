import { writeFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { canonicalizeEd25519PublicKey } from "./crypto.js";
const PEERS_PATH = join(homedir(), ".pi", "pi-reach", "peers.json");
export async function listPeers() {
    try {
        const raw = await readFile(PEERS_PATH, "utf8");
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed.peers) ? parsed.peers : [];
    }
    catch {
        return [];
    }
}
/**
 * Strict container read used by serialized storage mutations. Valid records
 * remain verbatim so one corrupt entry never erases other pairings.
 */
async function _readPeerContainerStrict() {
    let raw;
    try {
        raw = await readFile(PEERS_PATH, "utf8");
    }
    catch (error) {
        if (typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "ENOENT") {
            return [];
        }
        throw error;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.peers)) {
        throw new Error("Invalid peers.json container");
    }
    return parsed.peers;
}
let _peerMutationQueue = Promise.resolve();
const _ownerSlotTokens = new Map();
const _ownerStorageTokenBrand = Symbol("owner-storage-token");
function _ownerSlotKey(rawOwnerPubkey) {
    if (typeof rawOwnerPubkey !== "string") {
        // Invalid non-string records remain isolated; their quarantine slots never
        // collide with a valid canonical Owner identity.
        return `raw:quarantine:${typeof rawOwnerPubkey}`;
    }
    try {
        return `owner:${canonicalizeEd25519PublicKey(rawOwnerPubkey, "Owner record")}`;
    }
    catch {
        return `raw:string:${rawOwnerPubkey}`;
    }
}
function _tokenForSlot(slot) {
    const existing = _ownerSlotTokens.get(slot);
    if (existing)
        return existing;
    const token = Object.freeze({ [_ownerStorageTokenBrand]: true });
    _ownerSlotTokens.set(slot, token);
    return token;
}
function _invalidateOwnerSlot(rawOwnerPubkey) {
    const slot = _ownerSlotKey(rawOwnerPubkey);
    const token = Object.freeze({ [_ownerStorageTokenBrand]: true });
    _ownerSlotTokens.set(slot, token);
    return token;
}
function _serializePeerMutation(mutation) {
    const result = _peerMutationQueue.then(mutation, mutation);
    _peerMutationQueue = result.then(() => undefined, () => undefined);
    return result;
}
export function addPeer(record) {
    return _serializePeerMutation(async () => {
        const peers = await listPeers();
        const idx = peers.findIndex((peer) => !!peer &&
            typeof peer === "object" &&
            peer.remote_epk === record.remote_epk);
        const previousRecord = idx >= 0 ? peers[idx] : undefined;
        if (idx >= 0) {
            peers[idx] = record; // idempotent re-pair
        }
        else {
            peers.push(record);
        }
        await mkdir(dirname(PEERS_PATH), { recursive: true });
        await writeFile(PEERS_PATH, JSON.stringify({ peers }, null, 2));
        // A successful re-pair is a new storage provenance event even when the
        // record bytes happen to be identical.
        const token = _invalidateOwnerSlot(record.remote_epk);
        return idx >= 0
            ? { record, token, previousRecord }
            : { record, token };
    });
}
/**
 * Returns the set of distinct `remote_epk` values in peers.json.
 *
 * Each `remote_epk` is the paired Owner's Ed25519 public key and represents a
 * machine-scoped authorization entry.
 */
export async function listOwnerPubkeys() {
    const peers = await listPeers();
    const seen = new Set();
    for (const peer of peers) {
        if (!peer || typeof peer !== "object") {
            seen.add(peer);
            continue;
        }
        seen.add(peer.remote_epk);
    }
    return [...seen];
}
/**
 * Atomically snapshots raw Owner handles and their canonical-slot provenance.
 * The token is process-local and opaque to callers.
 */
export function snapshotOwnerPubkeys() {
    return _serializePeerMutation(async () => {
        const peers = await _readPeerContainerStrict();
        const rawOwners = new Set();
        for (const peer of peers) {
            if (!peer || typeof peer !== "object") {
                rawOwners.add(peer);
            }
            else {
                rawOwners.add(peer.remote_epk);
            }
        }
        return [...rawOwners].map((rawOwnerPubkey) => ({
            rawOwnerPubkey,
            token: _tokenForSlot(_ownerSlotKey(rawOwnerPubkey)),
        }));
    });
}
/**
 * Removes one exact raw handle only when its snapshot provenance still owns
 * the target canonical Owner slot. The final authority/token checks and sync
 * write share the existing serialized mutation lane.
 */
export function conditionalRemovePeer(remoteEpk, expectedToken, canCommit) {
    return _serializePeerMutation(async () => {
        const slot = _ownerSlotKey(remoteEpk);
        // Provenance belongs to the canonical Owner slot, not the exact raw
        // spelling. A stale slot must therefore win over an absent old spelling.
        if (_tokenForSlot(slot) !== expectedToken)
            return { outcome: "stale" };
        const peers = await _readPeerContainerStrict();
        const filtered = peers.filter((peer) => !peer ||
            typeof peer !== "object" ||
            peer.remote_epk !== remoteEpk);
        if (filtered.length === peers.length)
            return { outcome: "not_found" };
        await mkdir(dirname(PEERS_PATH), { recursive: true });
        // No await may intervene between the final token/authority checks and
        // synchronous write, preserving the lane's fail-closed commit boundary.
        if (_tokenForSlot(slot) !== expectedToken)
            return { outcome: "stale" };
        if (canCommit) {
            let authorized = false;
            try {
                authorized = canCommit();
            }
            catch {
                return { outcome: "no_authority" };
            }
            if (!authorized)
                return { outcome: "no_authority" };
        }
        writeFileSync(PEERS_PATH, JSON.stringify({ peers: filtered }, null, 2));
        return { outcome: "removed", nextToken: _invalidateOwnerSlot(remoteEpk) };
    });
}
/**
 * Compensates a specific addPeer write only while that write still owns its
 * canonical Owner slot. The receipt's raw written record must still be
 * present, so an out-of-band replacement cannot be removed or overwritten.
 */
export function conditionalRollbackPeer(receipt, canCommit) {
    return _serializePeerMutation(async () => {
        const slot = _ownerSlotKey(receipt.record.remote_epk);
        if (_tokenForSlot(slot) !== receipt.token)
            return { outcome: "stale" };
        const peers = await _readPeerContainerStrict();
        const idx = peers.findIndex((peer) => {
            try {
                return JSON.stringify(peer) === JSON.stringify(receipt.record);
            }
            catch {
                return false;
            }
        });
        if (idx < 0)
            return { outcome: "not_found" };
        const restoringPreviousRecord = "previousRecord" in receipt;
        const nextPeers = [...peers];
        if (restoringPreviousRecord) {
            nextPeers[idx] = receipt.previousRecord;
        }
        else {
            nextPeers.splice(idx, 1);
        }
        await mkdir(dirname(PEERS_PATH), { recursive: true });
        // No await may intervene between the final token/authority checks and
        // synchronous write, preserving the lane's fail-closed commit boundary.
        if (_tokenForSlot(slot) !== receipt.token)
            return { outcome: "stale" };
        if (canCommit) {
            let authorized = false;
            try {
                authorized = canCommit();
            }
            catch {
                return { outcome: "no_authority" };
            }
            if (!authorized)
                return { outcome: "no_authority" };
        }
        writeFileSync(PEERS_PATH, JSON.stringify({ peers: nextPeers }, null, 2));
        return {
            outcome: restoringPreviousRecord ? "restored" : "removed",
            nextToken: _invalidateOwnerSlot(receipt.record.remote_epk),
        };
    });
}
export function removePeer(remoteEpk, canCommit) {
    return _serializePeerMutation(async () => {
        const peers = await listPeers();
        const filtered = peers.filter((peer) => !peer ||
            typeof peer !== "object" ||
            peer.remote_epk !== remoteEpk);
        if (filtered.length === peers.length)
            return false;
        await mkdir(dirname(PEERS_PATH), { recursive: true });
        const serialized = JSON.stringify({ peers: filtered }, null, 2);
        if (canCommit) {
            // Guarded commits are atomic with their final authority check: fail
            // closed on false/throw, then synchronously persist the small JSON rewrite.
            let authorized = false;
            try {
                authorized = canCommit();
            }
            catch {
                return false;
            }
            if (!authorized)
                return false;
            writeFileSync(PEERS_PATH, serialized);
        }
        else {
            // Manual removals keep the established asynchronous storage behavior.
            await writeFile(PEERS_PATH, serialized);
        }
        const removed = true;
        if (removed)
            _invalidateOwnerSlot(remoteEpk);
        return removed;
    });
}
//# sourceMappingURL=owner_storage.js.map