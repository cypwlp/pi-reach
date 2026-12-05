import type { SessionManager } from "@earendil-works/pi-coding-agent";
import type { ClientFrame } from "../protocol/v2/index.js";
import { V2PeerChannel, type HostRouteIdentity } from "../transport/peer_channel.js";
import type { RelayClient } from "../transport/relay_client.js";
import { TimelineV2Service, type V2ServiceOptions } from "../timeline/v2_service.js";
import type { TimelineRuntime } from "../timeline/runtime.js";
import type { UserDeliveryBinding } from "../timeline/user_delivery_binding.js";
import type { AttachmentDelivery } from "../timeline/attachment_delivery.js";
export type OwnerBinding = {
    channel: V2PeerChannel;
    service: TimelineV2Service;
    sessionId: string;
    leafId: string | null;
};
export type CreateOwnerBindingOptions = {
    relayClient: RelayClient;
    ownerId: string;
    manager: SessionManager;
    runtime: TimelineRuntime;
    identity: HostRouteIdentity;
    extensionVersion: string;
    delivery: UserDeliveryBinding;
    attachments: AttachmentDelivery;
    onFrame: (frame: ClientFrame) => void;
    onTurn: (id: string) => void;
} & Pick<V2ServiceOptions, "onCancel" | "onAction" | "onListModels">;
export declare function createOwnerBinding(options: CreateOwnerBindingOptions): OwnerBinding;
