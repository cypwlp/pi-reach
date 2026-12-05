#!/usr/bin/env node
/** One local Pi process is one stable Relay endpoint with replaceable sessions. */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { hostname } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalizeEd25519PublicKey } from "./pairing/crypto.js";
import { pairingDisplay } from "./pairing/display.js";
import { qrSession } from "./pairing/qr.js";
import { addPeer, conditionalRollbackPeer, getOrCreateEd25519Keypair, KeyringUnavailableError, PairedIdentityMissingError, listPeers } from "./pairing/storage.js";
import { idSchema } from "./protocol/v2/index.js";
import { RelayClient } from "./transport/relay_client.js";
import { AttachmentRuntime } from "./runtime/attachment_binding.js";
import { FileBinding } from "./runtime/file_binding.js";
import { createSessionFrameRouter } from "./runtime/session_frame_router.js";
import { createPublishFileTool } from "./files/publish-tool.js";
import { createOwnerBinding } from "./runtime/create_owner_binding.js";
import { TimelineRuntime } from "./timeline/runtime.js";
import { UserDeliveryBinding } from "./timeline/user_delivery_binding.js";
import { handleModelSet, handleSessionCompact, handleThinkingSet, getModelsList } from "./actions/handlers.js";
import { ensureModelRegistry } from "./actions/registry.js";
import { SessionNewBridge } from "./actions/session_new_bridge.js";
import { registerCompactionActivity } from "./actions/compaction_activity.js";
import { defaultAgentName, loadLocalConfig } from "./session/local_config.js";
import { resolveRelayUrl, toWebSocketUrl } from "./config.js";
import { persistModelDefault, registerCommands } from "./commands.js";
import { installOwnerRouter } from "./runtime/owner_router.js";
import { RelayLifecycle } from "./runtime/relay_lifecycle.js";
import { PairingCoordinator } from "./runtime/pairing_coordinator.js";
import { ExtensionOwner } from "./runtime/extension_owner.js";
import { buildEndpointMetadata, currentSessionName } from "./runtime/endpoint_metadata.js";
import { clearLegacyRelayStatuses, renderRelayFooter } from "./runtime/footer.js";
const CTRL_PREFIX = "\x00pi-reach-ctrl:";
const CONTROL_PROTOCOL_VERSION = 2;
const EXTENSION_VERSION = readExtensionVersion();
const RUNTIME_CONTROL_STATUS_KEY = "pi-reach:control";
const PROCESS_IDENTITY_KEY = Symbol.for("pi-reach.endpoint-process-identity");
/** One Pi process owns a fresh endpoint identity; extension reloads reuse it. */
export function processEndpointIdentity() {
    const global = globalThis;
    const existing = global[PROCESS_IDENTITY_KEY];
    if (existing)
        return existing;
    const identity = Object.freeze({ endpointId: randomUUID(), runtimeInstanceId: randomUUID() });
    global[PROCESS_IDENTITY_KEY] = identity;
    return identity;
}
const endpointIdentity = processEndpointIdentity();
// Keep the resolved model object so current-model capabilities and identity stay
// tied to the same provider/id; the wire metadata still uses only its label.
let currentModel;
let currentThinking;
let working = false;
let currentSessionManager = null;
let timeline = null;
let piApi = null;
let footerCtx = null;
let lastCommandCtx = null;
let lastEventCtx = null;
let currentTurnId = null;
let replacedSessionId = null;
const sessionNewBridge = new SessionNewBridge({ getPi: () => piApi, onCommandContext: (ctx) => { lastCommandCtx = ctx; }, onReplaced: (ctx) => { lastCommandCtx = ctx; }, onFinished: () => finishSessionReplacement() });
function setCurrentModel(model) {
    currentModel = model;
}
function currentModelNameOrId(model) {
    if (!model)
        return undefined;
    if (typeof model === "string")
        return model;
    return "name" in model && model.name ? model.name : model.id;
}
export const _getState = () => relayLifecycle.state === "idle" ? "idle" : activeOwners.size > 0 ? "paired" : "started";
export const _getCachedPublicKeyForTest = () => relayLifecycle.keypair ? Buffer.from(relayLifecycle.keypair.publicKey).toString("base64") : null;
export const _getCurrentTurnIdForTest = () => currentTurnId;
export const _setPiForTest = (value) => { piApi = value; };
export const _setCurrentModelForTest = (value) => { currentModel = value; };
export const _hasPendingReconnect = () => relayLifecycle.hasPendingReconnect;
export const _getActivePeerCountForTest = () => activeOwners.size;
export const _hasActivePeerForTest = (ownerId) => activeOwners.has(ownerId);
export const _getDisposedForTest = () => relayLifecycle.disposed;
export const _setDisposedForTest = (value) => { relayLifecycle.setDisposed(value); };
export const _setSessionNewBridgeTimeoutForTest = (timeoutMs) => sessionNewBridge.setTimeoutForTest(timeoutMs);
function displayName(cwd = process.cwd()) { return loadLocalConfig(cwd).agent_name ?? defaultAgentName(cwd); }
function endpointMetadata(cwd = process.cwd()) {
    return buildEndpointMetadata({
        sessionManager: currentSessionManager,
        cwd,
        model: currentModelNameOrId(currentModel),
        thinking: currentThinking,
        working,
    });
}
function routeIdentity() {
    const keypair = relayLifecycle.keypair;
    if (!keypair)
        throw new Error("pi-reach identity is unavailable");
    return { deviceId: Buffer.from(keypair.publicKey).toString("base64"), endpointId: endpointIdentity.endpointId, runtimeInstanceId: endpointIdentity.runtimeInstanceId };
}
async function authorizedOwnerIds() {
    const owners = new Set();
    for (const record of await listPeers()) {
        try {
            owners.add(canonicalizeEd25519PublicKey(record.remote_epk, "stored Owner public key"));
        }
        catch { /* malformed legacy records have no Relay authority */ }
    }
    return [...owners];
}
function relayStatus() { return relayLifecycle.status; }
function emitRuntimeEvent(type, details) {
    try {
        piApi?.sendMessage({ customType: `pi-reach:${type}`, content: "", details, display: false });
    }
    catch { /* a stale session must not take down the process */ }
}
function emitRelayState() {
    emitRuntimeEvent("relay-state", { state: relayStatus(), endpoint_id: endpointIdentity.endpointId, runtime_instance_id: endpointIdentity.runtimeInstanceId });
}
function emitRuntimeReady(ctx) {
    const details = {
        control_protocol_version: CONTROL_PROTOCOL_VERSION,
        extension_version: EXTENSION_VERSION,
        endpoint_id: endpointIdentity.endpointId,
        runtime_instance_id: endpointIdentity.runtimeInstanceId,
        ...(currentSessionManager ? { session_id: currentSessionManager.getSessionId() } : {}),
    };
    emitRuntimeEvent("runtime-ready", details);
    if (ctx.mode !== "rpc")
        return;
    try {
        ctx.ui.setStatus(RUNTIME_CONTROL_STATUS_KEY, JSON.stringify({ type: "runtime_ready", ...details }));
    }
    catch { /* stale RPC UI context */ }
}
function emitRuntimeFailed(stage, code, message, retryable) {
    emitRuntimeEvent("runtime-failed", { stage, code, message, retryable });
}
let endpointUpdateQueue = Promise.resolve();
function updateEndpoint(expectedRelay) {
    let sent = false;
    const operation = endpointUpdateQueue.then(async () => {
        const relay = expectedRelay ?? relayLifecycle.relay;
        if (!relay?.isOpen() || !relayLifecycle.isCurrent(relay))
            return;
        try {
            const authorized = await authorizedOwnerIds();
            if (!relayLifecycle.isCurrent(relay) || !relay.isOpen())
                return;
            sent = relay.sendControl({
                type: "endpoint_update",
                metadata: endpointMetadata(),
                authorized_owner_ids: authorized,
            });
            // 同一次 flush 内紧跟宣告：relay 按顺序处理，保证索引能读到刚写入的 endpoint 元数据。
            if (sent)
                announceSession(relay);
        }
        catch { /* reconnect owns recovery */ }
    });
    endpointUpdateQueue = operation.then(() => undefined, () => undefined);
    return operation.then(() => sent);
}
/**
 * 向 Relay 宣告当前会话 ID，使会话索引不依赖浏览器是否在线。
 * 老 Relay 会丢弃未知控制帧，因此无需探测版本；发送失败交给重连后的再次宣告。
 */
function announceSession(expectedRelay) {
    const relay = expectedRelay ?? relayLifecycle.relay;
    const manager = currentSessionManager;
    if (manager === null || !relay?.isOpen() || !relayLifecycle.isCurrent(relay))
        return false;
    try {
        return relay.sendControl({
            type: "session_announce",
            endpoint_id: endpointIdentity.endpointId,
            runtime_instance_id: endpointIdentity.runtimeInstanceId,
            session_id: manager.getSessionId(),
        });
    }
    catch {
        return false;
    }
}
function publishPairingOffer(code, expiresAt, expectedRelay) {
    const invite = qrSession.getActiveInvite();
    const relay = expectedRelay ?? relayLifecycle.relay;
    if (!invite || invite.code !== code || invite.expiresAt !== expiresAt || expiresAt <= Date.now())
        return false;
    if (!relay?.isOpen() || !relayLifecycle.isCurrent(relay))
        return false;
    return relay.sendControl({
        type: "pairing_offer",
        code,
        endpoint_id: endpointIdentity.endpointId,
        runtime_instance_id: endpointIdentity.runtimeInstanceId,
        expires_at: expiresAt,
    });
}
function republishPairingOffer(relay) {
    const invite = qrSession.getActiveInvite();
    if (!invite)
        return;
    publishPairingOffer(invite.code, invite.expiresAt, relay);
}
function refreshFooter() {
    if (!footerCtx || (footerCtx.mode !== "tui" && footerCtx.mode !== "rpc"))
        return;
    const { ui, mode } = footerCtx;
    try {
        if (mode === "tui") {
            clearLegacyRelayStatuses(ui);
            renderRelayFooter(ui, relayLifecycle.displayStatus);
        }
        ui.setTitle(`${displayName()} · ${relayLifecycle.state === "idle" ? "Off" : "On"}`);
    }
    catch { /* stale UI context */ }
}
const attachmentRuntime = new AttachmentRuntime(endpointIdentity.runtimeInstanceId);
const attachments = () => attachmentRuntime.get();
const activeOwners = new Map();
const files = new FileBinding({ runtimeId: endpointIdentity.runtimeInstanceId, getManager: () => currentSessionManager, getBinding: (id) => activeOwners.get(id) });
const routeClientFrame = createSessionFrameRouter({ getBinding: (id) => activeOwners.get(id), getAttachments: () => attachments().store, files });
const userDelivery = new UserDeliveryBinding({
    isIdle: () => lastEventCtx?.isIdle() ?? false,
    canAcceptNormal: () => piApi !== null && lastEventCtx !== null,
    getPi: () => piApi,
    getTimeline: () => timeline,
    getCurrentSessionId: () => currentSessionManager?.getSessionId() ?? null,
    getCurrentLeafId: () => currentSessionManager?.getLeafId() ?? null,
    findTarget: (ownerId) => activeOwners.get(ownerId) ?? null,
    prepareAttachment: (frame, ownerId) => {
        if (!currentSessionManager || !timeline)
            throw new Error("Attachment session unavailable");
        return attachments().prepare(frame, ownerId, currentSessionManager, timeline);
    },
    beforeSend: (correlation) => { if (currentSessionManager)
        attachmentRuntime.current?.beforeSend(correlation, currentSessionManager); },
    sendFrames: (ownerId, frames) => {
        const binding = activeOwners.get(ownerId);
        if (binding)
            for (const frame of frames)
                binding.channel.sendV2(frame);
    },
});
const relayLifecycle = new RelayLifecycle({
    loadIdentity: getOrCreateEd25519Keypair,
    resolveRelayUrl,
    createClient: (url, identity) => new RelayClient(toWebSocketUrl(url), identity),
    buildConnectOptions: hostConnectOptions,
    handleIdentityError: (error, ctx) => {
        if (!(error instanceof KeyringUnavailableError) && !(error instanceof PairedIdentityMissingError))
            return false;
        emitRuntimeFailed("identity", error instanceof KeyringUnavailableError ? "keyring_unavailable" : "paired_identity_missing", error.message, false);
        try {
            ctx.ui.notify(`[pi-reach] Cannot access the established device identity: ${error.message}`, "error");
        }
        catch { /* stale UI context */ }
        return true;
    },
    describeConnection: (resolution) => `[pi-reach] Connecting endpoint ${endpointIdentity.endpointId.slice(0, 8)} to ${resolution.url} (source: ${resolution.source})…`,
    onStateChange: emitRelayState,
    onDisplayStatusChange: refreshFooter,
    onConnected: (client, ctx) => {
        installRouteListener(client);
        republishPairingOffer(client);
        if (!ctx)
            void updateEndpoint(client);
    },
    onDisconnected: () => {
        for (const ownerId of [...activeOwners.keys()])
            detachOwner(ownerId);
        pairingCoordinator.abandonInactive();
    },
});
function detachOwner(ownerId) {
    const binding = activeOwners.get(ownerId);
    if (!binding)
        return;
    files.closeOwner(ownerId);
    binding.service.dispose();
    userDelivery.clearOwner(ownerId, binding.service);
    try {
        binding.channel.detach();
    }
    catch { /* best effort */ }
    activeOwners.delete(ownerId);
}
function closeOwner(ownerId, reason) {
    const binding = activeOwners.get(ownerId);
    if (!binding)
        return;
    binding.channel.sendV2({
        protocol_version: 2,
        type: "bye",
        session_id: binding.sessionId,
        leaf_id: binding.service.leafId,
        reason,
    });
    detachOwner(ownerId);
}
function broadcastV2(factory) {
    for (const { channel, service } of activeOwners.values())
        for (const frame of factory(service))
            channel.sendV2(frame);
}
function finishSessionReplacement() {
    const sessionId = replacedSessionId;
    if (!sessionId)
        return;
    replacedSessionId = null;
    for (const [ownerId, { channel, service }] of [...activeOwners]) {
        channel.sendV2({ protocol_version: 2, type: "bye", session_id: sessionId, leaf_id: service.leafId, reason: "session_replaced" });
        detachOwner(ownerId);
    }
}
function ensureTimeline(sessionManager) {
    currentSessionManager = sessionManager;
    if (!timeline) {
        timeline = new TimelineRuntime({
            prepareStarted: (started, manager, runtime) => attachmentRuntime.current?.started(started, manager, runtime) ?? started,
            onStarted: (started) => userDelivery.onStarted(started),
            onPartial: (partial) => {
                broadcastV2((service) => service.partialFrames(partial));
            },
            onPublished: (event, correlation) => {
                broadcastV2((service) => service.publishFrames(event));
                userDelivery.onPublished(event, correlation);
            },
        });
    }
    timeline.attach(sessionManager);
    return timeline;
}
function refreshOwnerScopes(reason) {
    files.invalidate();
    userDelivery.clearAll();
    if (currentSessionManager)
        attachmentRuntime.reset(currentSessionManager.getSessionId());
    for (const { channel, service } of activeOwners.values()) {
        service.refreshScope();
        for (const frame of service.reset(reason))
            channel.sendV2(frame);
    }
}
function actionSender(ownerId, channelId) {
    return {
        send(message) {
            const binding = activeOwners.get(ownerId);
            if (!binding)
                return;
            if (message.type === "action_ok" || message.type === "action_error") {
                binding.channel.sendV2({ ...message, protocol_version: 2, target_channel_id: channelId });
            }
        },
    };
}
function routeAction(ownerId, frame) {
    const sender = actionSender(ownerId, frame.channel_id);
    const ctx = (lastEventCtx ?? lastCommandCtx);
    switch (frame.type) {
        case "session_compact":
            handleSessionCompact(ctx, sender, frame);
            return;
        case "session_new":
            sessionNewBridge.dispatch(sender, frame);
            return;
        case "model_set":
            if (piApi)
                void handleModelSet(piApi, ctx, ensureModelRegistry(ctx), sender, frame, persistModelDefault, setCurrentModel);
            return;
        case "thinking_set":
            if (piApi)
                handleThinkingSet(piApi, sender, frame);
            return;
    }
}
function createBinding(relayClient, ownerId) {
    const manager = currentSessionManager;
    if (!manager)
        return null;
    return createOwnerBinding({ relayClient, ownerId, manager, runtime: ensureTimeline(manager),
        identity: routeIdentity(), extensionVersion: EXTENSION_VERSION, delivery: userDelivery, attachments: attachments(),
        onFrame: (frame) => routeClientFrame(ownerId, frame), onTurn: (id) => { currentTurnId = id; },
        onCancel: () => {
            const abort = lastEventCtx?.abort ?? lastCommandCtx?.abort;
            if (!abort)
                return false;
            abort();
            // 终端界面的中止会把 Pi 自身队列（含未开始的插入）放回终端输入框；排队消息随之撤回，与 Esc 一致。
            userDelivery.withdrawAfterCancel(lastEventCtx?.hasPendingMessages() === false);
            return true;
        },
        onAction: (frame) => routeAction(ownerId, frame),
        onListModels: () => {
            if (!piApi)
                throw new Error("model configuration unavailable");
            return getModelsList((lastEventCtx ?? lastCommandCtx), ensureModelRegistry((lastEventCtx ?? lastCommandCtx)), piApi.getThinkingLevel(), currentModel);
        },
    });
}
function attachOwner(relayClient, ownerId) {
    detachOwner(ownerId);
    const binding = createBinding(relayClient, ownerId);
    if (!binding)
        return null;
    activeOwners.set(ownerId, binding);
    return binding;
}
function installRouteListener(relayClient) {
    const detachOwners = installOwnerRouter(relayClient, {
        isCurrent: (candidate) => relayLifecycle.isCurrent(candidate),
        routeIdentity,
        hasOwner: (ownerId) => activeOwners.has(ownerId),
        findKnownOwner: async (ownerId) => !!await findKnownOwner(ownerId),
        attachOwner,
        routeClientFrame,
        handlePairRequest: (relay, ownerId, frame) => pairingCoordinator.handle(relay, ownerId, frame),
    });
    // Relay 在 host 注册后主动询问当前会话：此时会话可能早于连线就已启动，
    // 只靠 endpoint_update 的时机无法保证被宣告。
    const onControl = (line) => {
        try {
            const frame = JSON.parse(line);
            if (frame?.type === "session_query")
                announceSession(relayClient);
            // 免配对授权：Relay 已用管理凭证确认这个浏览器可信，直接把它的公钥写进已配对清单，
            // 之后刷新 endpoint_update，Relay 的 ACL 与浏览器列表都会同步。
            if (frame?.type === "owner_grant" && typeof frame.owner_id === "string") {
                void addPeer({ name: "Pi Reach Web", remote_epk: frame.owner_id, paired_at: new Date().toISOString() })
                    .then(() => updateEndpoint(relayClient))
                    .catch(() => undefined);
            }
        }
        catch { /* ignore malformed control frames */ }
    };
    relayClient.on("message", onControl);
    return () => {
        relayClient.off("message", onControl);
        detachOwners();
    };
}
async function findKnownOwner(ownerId) {
    let canonical;
    try {
        canonical = canonicalizeEd25519PublicKey(ownerId, "Relay Owner key");
    }
    catch {
        return null;
    }
    for (const record of await listPeers()) {
        try {
            if (canonicalizeEd25519PublicKey(record.remote_epk, "stored Owner public key") === canonical)
                return record;
        }
        catch { /* bad stored record */ }
    }
    return null;
}
const pairingCoordinator = new PairingCoordinator({
    qrSession,
    routeIdentity,
    isRelayCurrent: (relay) => relayLifecycle.isCurrent(relay),
    attachOwner,
    activeBinding: (ownerId) => activeOwners.get(ownerId),
    addPeer,
    rollbackPeer: conditionalRollbackPeer,
    updateEndpoint: (relay) => updateEndpoint(relay),
    refreshCurrentEndpoint: () => updateEndpoint(),
    buildPairOk: (frame) => ({
        protocol_version: 2,
        type: "pair_ok",
        in_reply_to: frame.id,
        session_name: currentSessionName(currentSessionManager),
        session_started_at: Date.now(),
        endpoint_id: endpointIdentity.endpointId,
        harness: { name: "Pi coding agent", version: EXTENSION_VERSION },
        hostname: hostname(),
    }),
    onPaired: (code, deviceName) => pairingDisplay.paired(code, deviceName),
});
function closeRelay(reason) {
    files.invalidate();
    userDelivery.clearAll();
    attachmentRuntime.close();
    sessionNewBridge.clear("session replacement cancelled because the endpoint closed");
    qrSession.clear();
    pairingDisplay.hide();
    replacedSessionId = null;
    if (reason) {
        for (const { channel, service } of activeOwners.values()) {
            channel.sendV2({ protocol_version: 2, type: "bye", session_id: currentSessionManager?.getSessionId() ?? "unknown", leaf_id: currentSessionManager?.getLeafId() ?? null, reason });
        }
    }
    relayLifecycle.stop();
}
async function hostConnectOptions(cwd = process.cwd()) {
    return {
        role: "host",
        endpointId: endpointIdentity.endpointId,
        runtimeInstanceId: endpointIdentity.runtimeInstanceId,
        metadata: endpointMetadata(cwd),
        authorizedOwnerIds: await authorizedOwnerIds(),
    };
}
function start(ctx) { return relayLifecycle.start(ctx); }
function waitForInitialRelay() { return relayLifecycle.waitForInitial(); }
function readExtensionVersion() {
    const here = fileURLToPath(import.meta.url);
    const pkg = JSON.parse(readFileSync(join(dirname(dirname(here)), "package.json"), "utf8"));
    const version = idSchema.safeParse(pkg.version);
    if (!version.success)
        throw new Error("Pi Reach Extension package has an invalid version");
    return version.data;
}
const APPLIED = Symbol.for("pi-reach.endpoint-extension-applied");
function appliedSet() {
    const global = globalThis;
    return global[APPLIED] ??= new WeakSet();
}
const commandDependencies = {
    start,
    waitForInitialRelay,
    stop: () => closeRelay("peer_stop"),
    state: () => relayLifecycle.state,
    relayStatus,
    relayUrl: () => relayLifecycle.relayUrl,
    endpointIdentity: () => endpointIdentity,
    activeOwnerCount: () => activeOwners.size,
    isOwnerActive: (ownerId) => activeOwners.has(ownerId),
    closeOwner,
    updateEndpoint: async () => { await updateEndpoint(); },
    displayName,
    keypair: () => relayLifecycle.keypair,
    hasRelay: () => relayLifecycle.relay?.isOpen() === true,
    publishPairingOffer: (code, expiresAt) => publishPairingOffer(code, expiresAt),
    setCommandContext: (ctx) => { lastCommandCtx = ctx; footerCtx = ctx; },
    runInternalSessionNew: (token, ctx) => sessionNewBridge.run(token, ctx),
};
const extension = (api) => {
    if (appliedSet().has(api))
        return;
    appliedSet().add(api);
    const owner = new ExtensionOwner();
    const pi = owner.guard(api);
    registerCommands(pi, commandDependencies);
    registerCompactionActivity(pi, (frame) => broadcastV2((service) => service.sessionId === frame.session_id ? [frame] : []), (entry, manager) => { ensureTimeline(manager).publishSessionEntry(entry, manager); });
    pi.registerTool(createPublishFileTool({ getManager: () => currentSessionManager, isCurrent: () => owner.isCurrent(), getGeneration: () => files.generation, getGroupId: () => timeline?.currentGroupId ?? null, inspect: (path) => files.reader.inspectForPublication(path) }));
    pi.on("input", (event) => {
        if (event.text.startsWith(CTRL_PREFIX)) {
            const control = event.text.slice(CTRL_PREFIX.length).trim();
            if (control === "relay:on")
                void start({ ui: { notify: () => undefined }, cwd: process.cwd() });
            else if (control === "relay:off")
                closeRelay("peer_stop");
            else if (control === "relay:status")
                emitRelayState();
            return { action: "handled" };
        }
        return undefined;
    });
    pi.on("session_before_switch", (event) => sessionNewBridge.beforeSwitch(event.reason));
    pi.on("session_before_fork", () => sessionNewBridge.beforeFork());
    pi.on("session_info_changed", () => { void updateEndpoint(); });
    pi.on("model_select", (event) => {
        setCurrentModel(event.model);
        void updateEndpoint();
    });
    pi.on("thinking_level_select", (event) => {
        currentThinking = event.level;
        void updateEndpoint();
    });
    // working 按整次运行计算，工具调用之间的 turn 边界不改变运行状态。
    pi.on("agent_start", () => { timeline?.onAgentStart(); working = true; void updateEndpoint(); });
    pi.on("agent_end", (event) => {
        timeline?.onAgentEnd(event.messages);
        working = false;
        void updateEndpoint();
        currentTurnId = null;
        userDelivery.scheduleDrain();
    });
    pi.on("agent_settled", () => userDelivery.scheduleDrain());
    pi.on("turn_end", (_event, ctx) => {
        const manager = ctx.sessionManager;
        if (manager)
            ensureTimeline(manager).onTurnEnd(manager);
    });
    pi.on("message_start", (event, ctx) => {
        const manager = ctx.sessionManager;
        if (manager)
            ensureTimeline(manager).onMessageStart(event.message, manager);
    });
    pi.on("message_update", (event, ctx) => {
        const manager = ctx.sessionManager;
        if (manager)
            ensureTimeline(manager).onMessageUpdate(event, manager);
    });
    pi.on("message_end", (event, ctx) => {
        const manager = ctx.sessionManager;
        if (manager)
            ensureTimeline(manager).onMessageEnd(event.message, manager);
    });
    pi.on("tool_execution_start", (event, ctx) => {
        const manager = ctx.sessionManager;
        if (manager)
            ensureTimeline(manager).onToolExecutionStart(event, manager);
    });
    pi.on("tool_execution_update", (event, ctx) => {
        const manager = ctx.sessionManager;
        if (manager)
            ensureTimeline(manager).onToolExecutionUpdate(event, manager);
    });
    pi.on("tool_execution_end", (event, ctx) => {
        const manager = ctx.sessionManager;
        if (manager)
            ensureTimeline(manager).onToolExecutionEnd(event, manager);
    });
    api.on("session_start", (event, ctx) => {
        if (!owner.activate(event, ctx))
            return;
        piApi = api;
        lastEventCtx = ctx;
        footerCtx = ctx;
        refreshFooter();
        setCurrentModel(ctx.model);
        const manager = ctx.sessionManager;
        if (manager) {
            files.invalidate();
            userDelivery.clearAll();
            currentSessionManager = manager;
            attachmentRuntime.reset(manager.getSessionId());
            ensureTimeline(manager).resetSession(manager);
            emitRuntimeEvent("session-changed", { endpoint_id: endpointIdentity.endpointId, runtime_instance_id: endpointIdentity.runtimeInstanceId, session_id: manager.getSessionId(), leaf_id: manager.getLeafId() ?? null });
            emitRuntimeReady(ctx);
            if (!sessionNewBridge.isRunning())
                finishSessionReplacement();
            void updateEndpoint();
        }
        try {
            currentThinking = pi.getThinkingLevel();
        }
        catch { /* optional SDK capability */ }
        if (relayLifecycle.state === "idle")
            void start(ctx).catch((error) => {
                try {
                    ctx.ui.notify(`[pi-reach] Startup failed: ${String(error)}`, "error");
                }
                catch { /* stale UI context */ }
            });
    });
    pi.on("session_tree", () => refreshOwnerScopes("branch_changed"));
    api.on("session_shutdown", (event) => {
        if (!owner.isCurrent())
            return;
        files.invalidate();
        userDelivery.clearAll();
        footerCtx = null;
        if (event.reason !== "quit") {
            replacedSessionId = currentSessionManager?.getSessionId() ?? null;
            if (currentSessionManager)
                attachmentRuntime.reset(currentSessionManager.getSessionId());
            currentSessionManager = null;
            owner.release(event);
            return;
        }
        relayLifecycle.setDisposed(true);
        closeRelay("shutdown");
        owner.release(event);
    });
};
export default extension;
/** Compatibility seam used by focused extension tests. */
export async function _startRelayForTest(ctx) { await start(ctx); }
export async function _stopForTest(_ctx) { closeRelay("peer_stop"); }
export async function _connectForTest(ctx) { await start(ctx); }
//# sourceMappingURL=index.js.map