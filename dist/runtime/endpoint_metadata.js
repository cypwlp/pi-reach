export const UNTITLED_SESSION_NAME = "Untitled session";
export function currentSessionName(sessionManager) {
    const name = sessionManager?.getSessionName?.();
    return name?.trim() || UNTITLED_SESSION_NAME;
}
export function buildEndpointMetadata({ sessionManager, cwd, model, thinking, working, }) {
    return {
        kind: "interactive",
        name: currentSessionName(sessionManager),
        cwd,
        pid: process.pid,
        started_at: Date.now(),
        ...(model ? { model } : {}),
        ...(thinking ? { thinking } : {}),
        working,
    };
}
//# sourceMappingURL=endpoint_metadata.js.map