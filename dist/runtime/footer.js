const LEGACY_STATUS_KEYS = ["pi-reach:control", "pi-reach:owner-active", "pi-reach:session"];
const STATUS_PRESENTATION = {
    connecting: { color: "dim", text: "连接中" },
    connected: { color: "dim", text: "已连接" },
    reconnecting: { color: "warning", text: "重连中" },
    off: { color: "dim", text: "已关闭" },
    failed: { color: "error", text: "启动失败" },
};
export function clearLegacyRelayStatuses(ui) {
    for (const key of LEGACY_STATUS_KEYS)
        ui.setStatus(key, undefined);
}
export function renderRelayFooter(ui, displayStatus) {
    const { color, text } = STATUS_PRESENTATION[displayStatus];
    const prefix = "Pi Reach · ";
    const status = color === "dim"
        ? ui.theme.fg("dim", prefix + text)
        : ui.theme.fg("dim", prefix) + ui.theme.fg(color, text);
    ui.setStatus("pi-reach:relay", status);
}
//# sourceMappingURL=footer.js.map