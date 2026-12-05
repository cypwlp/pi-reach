import type { PeerRecord, PeerWriteReceipt } from "../pairing/storage.js";
import type { QRSession } from "../pairing/qr.js";
import type { ClientFrame, ServerFrame } from "../protocol/v2/index.js";
import type { RelayClient } from "../transport/relay_client.js";
import { V2PeerChannel, type HostRouteIdentity } from "../transport/peer_channel.js";
type PairRequest = Extract<ClientFrame, {
    type: "pair_request";
}>;
type PairOk = Extract<ServerFrame, {
    type: "pair_ok";
}>;
export interface PairingBinding {
    readonly channel: V2PeerChannel;
}
export interface PairingCoordinatorDependencies {
    readonly qrSession: QRSession;
    readonly routeIdentity: () => HostRouteIdentity;
    readonly isRelayCurrent: (relay: RelayClient) => boolean;
    readonly attachOwner: (relay: RelayClient, ownerId: string) => PairingBinding | null;
    readonly activeBinding: (ownerId: string) => PairingBinding | undefined;
    readonly addPeer: (record: PeerRecord) => Promise<PeerWriteReceipt>;
    readonly rollbackPeer: (receipt: PeerWriteReceipt) => Promise<unknown>;
    readonly updateEndpoint: (relay: RelayClient) => Promise<boolean>;
    readonly refreshCurrentEndpoint: () => Promise<boolean>;
    readonly buildPairOk: (frame: PairRequest) => PairOk;
    readonly onPaired: (code: string, deviceName: string) => void;
}
/** Coordinates one-process pairing retries across storage and Relay lifecycles. */
export declare class PairingCoordinator {
    private readonly deps;
    private readonly attempts;
    constructor(deps: PairingCoordinatorDependencies);
    handle(relay: RelayClient, ownerId: string, frame: PairRequest): Promise<void>;
    abandonInactive(): void;
    private run;
    private rollback;
    private lifecycleIsCurrent;
    private canCommit;
    private reject;
    private sendError;
    private attemptKey;
}
export {};
