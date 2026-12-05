export interface LocalConfig {
    agent_name?: string;
}
export declare function localConfigExists(cwd: string): boolean;
export declare function loadLocalConfig(cwd: string): LocalConfig;
export declare function saveLocalConfig(cwd: string, patch: Partial<LocalConfig>): void;
export declare function defaultAgentName(cwd: string): string;
