import { decodeClientFrameV2 } from "../protocol/v2/index.js";
import { decodeRoutePayload } from "../vendor/protocol/outer/index.js";
import { parseIncomingRoute } from "../transport/peer_channel.js";
/** Routes unbound Owner frames without duplicating bound peer-channel traffic. */
export function installOwnerRouter(relay, deps) {
    const listener = (line) => {
        if (!deps.isCurrent(relay))
            return;
        const route = parseIncomingRoute(line, deps.routeIdentity());
        if (!route?.source_owner_id)
            return;
        const payload = decodeRoutePayload(route);
        if (!payload)
            return;
        let frame;
        try {
            frame = decodeClientFrameV2(payload);
        }
        catch {
            return;
        }
        if ((frame.type === "pair_request") !== (route.purpose === "pairing"))
            return;
        const ownerId = route.source_owner_id;
        if (frame.type === "pair_request") {
            void deps.handlePairRequest(relay, ownerId, frame);
            return;
        }
        if (deps.hasOwner(ownerId))
            return;
        void deps.findKnownOwner(ownerId).then((known) => {
            if (!known || !deps.isCurrent(relay))
                return;
            deps.attachOwner(relay, ownerId);
            deps.routeClientFrame(ownerId, frame);
        });
    };
    relay.on("message", listener);
    return () => relay.off("message", listener);
}
//# sourceMappingURL=owner_router.js.map