import { V2PeerChannel } from "../transport/peer_channel.js";
/** Coordinates one-process pairing retries across storage and Relay lifecycles. */
export class PairingCoordinator {
    deps;
    attempts = new Map();
    constructor(deps) {
        this.deps = deps;
    }
    async handle(relay, ownerId, frame) {
        if (!this.deps.isRelayCurrent(relay))
            return;
        const key = this.attemptKey(ownerId, frame.id);
        const pending = this.attempts.get(key);
        if (pending) {
            await pending.completion;
            return this.handle(relay, ownerId, frame);
        }
        const reservation = this.deps.qrSession.reserveCode(frame.code, ownerId, frame.id);
        if (reservation.status === "expired" || reservation.status === "consumed" || reservation.status === "unknown") {
            const code = reservation.status === "expired" ? "token_expired" : reservation.status === "consumed" ? "token_consumed" : "token_unknown";
            this.reject(relay, ownerId, frame, code, reservation.status === "consumed" ? "Pairing code is already in use" : "Pairing code is invalid or expired");
            return;
        }
        if (reservation.status === "committed") {
            const activeBinding = this.deps.activeBinding(ownerId);
            if (activeBinding) {
                activeBinding.channel.sendV2(reservation.completion);
                return;
            }
            const replayBinding = this.deps.attachOwner(relay, ownerId);
            replayBinding?.channel.sendV2(reservation.completion);
            return;
        }
        if (reservation.status !== "reserved")
            return;
        const binding = this.deps.attachOwner(relay, ownerId);
        if (!binding) {
            this.deps.qrSession.releaseCode(reservation.reservation);
            return;
        }
        let resolveCompletion;
        const completion = new Promise((resolve) => { resolveCompletion = resolve; });
        const attempt = {
            key,
            ownerId,
            relay,
            binding,
            reservation: reservation.reservation,
            completion,
            resolveCompletion,
        };
        this.attempts.set(key, attempt);
        void this.run(attempt, frame);
    }
    abandonInactive() {
        for (const attempt of [...this.attempts.values()]) {
            if (this.lifecycleIsCurrent(attempt))
                continue;
            this.attempts.delete(attempt.key);
            this.deps.qrSession.releaseCode(attempt.reservation);
            attempt.resolveCompletion(null);
        }
    }
    async run(attempt, frame) {
        let completion = null;
        let receipt;
        try {
            receipt = await this.deps.addPeer({ name: frame.device_name, remote_epk: attempt.ownerId, paired_at: new Date().toISOString() });
            if (!this.canCommit(attempt)) {
                await this.rollback(receipt);
                return;
            }
            // peers.json is durable authority, but do not confirm pairing while the
            // current Relay has explicitly rejected the ACL frame. A later retry of
            // the same request can safely repeat the idempotent write.
            const aclSent = await this.deps.updateEndpoint(attempt.relay);
            if (!aclSent || !this.canCommit(attempt)) {
                await this.rollback(receipt);
                return;
            }
            const pairOk = this.deps.buildPairOk(frame);
            if (!this.deps.qrSession.commitCode(attempt.reservation, pairOk)) {
                await this.rollback(receipt);
                return;
            }
            completion = pairOk;
            attempt.binding.channel.sendV2(pairOk);
            try {
                this.deps.onPaired(attempt.reservation.code, frame.device_name);
            }
            catch { /* UI must not undo a committed pairing */ }
        }
        catch {
            if (receipt)
                await this.rollback(receipt);
            if (this.lifecycleIsCurrent(attempt)) {
                this.sendError(attempt.binding.channel, frame, "internal_error", "Failed to persist pairing");
            }
        }
        finally {
            if (!completion)
                this.deps.qrSession.releaseCode(attempt.reservation);
            if (this.attempts.get(attempt.key) === attempt)
                this.attempts.delete(attempt.key);
            attempt.resolveCompletion(completion);
        }
    }
    async rollback(receipt) {
        try {
            await this.deps.rollbackPeer(receipt);
        }
        catch {
            // A failed compensation leaves peers.json authoritative.
        }
        // A new Relay may have announced the transient write while this old
        // attempt was pending. Always refresh whichever Relay is current now.
        try {
            await this.deps.refreshCurrentEndpoint();
        }
        catch { /* reconnect owns recovery */ }
    }
    lifecycleIsCurrent(attempt) {
        return this.deps.isRelayCurrent(attempt.relay) && this.deps.activeBinding(attempt.ownerId) === attempt.binding;
    }
    canCommit(attempt) {
        return this.lifecycleIsCurrent(attempt) && this.deps.qrSession.isReservationCurrent(attempt.reservation);
    }
    reject(relay, ownerId, frame, code, message) {
        const channel = new V2PeerChannel(relay, ownerId, this.deps.routeIdentity(), () => undefined);
        this.sendError(channel, frame, code, message);
        channel.detach();
    }
    sendError(channel, frame, code, message) {
        channel.sendV2({ protocol_version: 2, type: "pair_error", in_reply_to: frame.id, code, message });
    }
    attemptKey(ownerId, requestId) {
        return `${ownerId}\u0000${requestId}`;
    }
}
//# sourceMappingURL=pairing_coordinator.js.map