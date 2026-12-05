import { V2PeerChannel } from "../transport/peer_channel.js";
import { TimelineV2Service } from "../timeline/v2_service.js";
export function createOwnerBinding(options) {
    const { ownerId, manager, runtime, delivery, attachments } = options;
    const channel = new V2PeerChannel(options.relayClient, ownerId, options.identity, options.onFrame);
    let service;
    service = new TimelineV2Service({ sessionManager: manager, senderRef: ownerId,
        extensionVersion: options.extensionVersion, runtime,
        onToolDetailFrame: (frame) => channel.sendV2(frame),
        onAttachmentReplay: (frame) => attachments.replay(frame, ownerId, manager, runtime),
        onAttachmentStatus: (clientRequestId) => attachments.status(ownerId, clientRequestId, manager, runtime),
        onDeliveryStage: (clientRequestId) => delivery.lookup(ownerId, service, clientRequestId),
        onUserMessage: (frame, correlation) => {
            options.onTurn(frame.client_request_id);
            return delivery.submit(frame, correlation, { ownerId, sessionId: manager.getSessionId(),
                leafId: manager.getLeafId() ?? null, service, clientRequestId: frame.client_request_id });
        },
        onQueueSnapshot: () => delivery.snapshot(ownerId, service),
        onQueuedMessageClear: (targetId) => delivery.clearQueued(ownerId, service, targetId),
        onQueuedMessageSteer: (targetId) => delivery.steerQueued(ownerId, service, targetId).kind,
        onCancel: options.onCancel, onAction: options.onAction, onListModels: options.onListModels,
    });
    return { channel, service, sessionId: manager.getSessionId(), leafId: manager.getLeafId() ?? null };
}
//# sourceMappingURL=create_owner_binding.js.map