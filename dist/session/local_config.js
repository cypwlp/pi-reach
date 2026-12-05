import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
const LOCAL_DIR = ".pi/pi-reach";
const LOCAL_FILE = "config.json";
function pathFor(cwd) {
    return join(cwd, LOCAL_DIR, LOCAL_FILE);
}
function parseLocalConfig(raw) {
    let parsed;
    try {
        parsed = JSON.parse(raw);
    }
    catch {
        return null;
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
        return null;
    const agentName = parsed["agent_name"];
    return typeof agentName === "string" && agentName.trim()
        ? { agent_name: agentName.trim() }
        : {};
}
export function localConfigExists(cwd) {
    return existsSync(pathFor(cwd));
}
export function loadLocalConfig(cwd) {
    const path = pathFor(cwd);
    if (!existsSync(path))
        return {};
    try {
        return parseLocalConfig(readFileSync(path, "utf8")) ?? {};
    }
    catch {
        return {};
    }
}
export function saveLocalConfig(cwd, patch) {
    const path = pathFor(cwd);
    const next = { ...loadLocalConfig(cwd), ...patch };
    try {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, JSON.stringify(next, null, 2));
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.warn(`[pi-reach] could not persist local config ${path}: ${message}`);
    }
}
export function defaultAgentName(cwd) {
    return basename(cwd) || "agent";
}
//# sourceMappingURL=local_config.js.map