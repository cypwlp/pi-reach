import type { ExtensionContext } from "@earendil-works/pi-coding-agent";
import { type PairingInvite } from "./qr.js";
export declare const PAIR_WIDGET_KEY = "pi-reach-pair-code";
type PairingUi = Pick<ExtensionContext["ui"], "notify" | "setWidget">;
/** 去掉控制与格式字符，防止 Owner 自报的设备名向终端注入转义序列。 */
export declare function displayDeviceName(deviceName: string): string;
/**
 * 管理配对二维码 widget：配对成功、配对码过期或 Relay 关闭时收起。
 * 只负责界面；邀请状态仍由 QRSession 持有，成功后保留以便重放 pair_ok。
 */
export declare class PairingDisplay {
    private shown;
    show(ui: PairingUi, invite: PairingInvite): void;
    paired(code: string, deviceName: string): void;
    hide(): void;
    private expire;
    /** 收起指定配对码的二维码；已被新配对码替换时返回 null，避免误收新二维码。 */
    private take;
}
export declare const pairingDisplay: PairingDisplay;
export {};
