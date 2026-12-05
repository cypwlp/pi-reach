import type { ExtensionContext } from "@earendil-works/pi-coding-agent";
import type { RelayDisplayStatus } from "./relay_lifecycle.js";
type FooterUi = Pick<ExtensionContext["ui"], "setStatus" | "theme">;
export declare function clearLegacyRelayStatuses(ui: FooterUi): void;
export declare function renderRelayFooter(ui: FooterUi, displayStatus: RelayDisplayStatus): void;
export {};
