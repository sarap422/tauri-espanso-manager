// Tauri API の型付きラッパー
// すべての invoke() 呼び出しはこのファイルを経由する

import type { AppSettings } from "../types/snippet";

// デフォルト設定値
const DEFAULT_SETTINGS: AppSettings = {
  baseYmlPath: null,
  autostartEnabled: false,
  espansoAutostart: false,
  espansoPath: null,
};

// tauri-plugin-store のデフォルト値
const STORE_DEFAULTS = {
  base_yml_path: null as string | null,
  autostart_enabled: false,
  espanso_autostart: false,
  espanso_path: null as string | null,
};

// Tauri 環境かどうかを判定
function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

// Tauri 環境でのみ動的インポートする invoke
async function tauriInvoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
}

export const TauriBridge = {
  readFile: async (path: string): Promise<string> => {
    if (!isTauri()) {
      throw new Error("Tauri 環境外ではファイル読み込みできません");
    }
    return tauriInvoke<string>("read_file", { path });
  },

  writeFile: async (path: string, content: string): Promise<void> => {
    if (!isTauri()) {
      throw new Error("Tauri 環境外ではファイル書き込みできません");
    }
    return tauriInvoke<void>("write_file", { path, content });
  },

  fileExists: async (path: string): Promise<boolean> => {
    if (!isTauri()) {
      return false;
    }
    return tauriInvoke<boolean>("file_exists", { path });
  },

  pickFile: async (): Promise<string | null> => {
    if (!isTauri()) return null;
    const { open } = await import("@tauri-apps/plugin-dialog");
    const result = await open({
      filters: [
        { name: "YAML / CSV", extensions: ["yml", "yaml", "csv"] },
      ],
    });
    if (typeof result === "string") return result;
    return null;
  },

  pickSavePath: async (defaultPath: string): Promise<string | null> => {
    if (!isTauri()) return null;
    const { save } = await import("@tauri-apps/plugin-dialog");
    return save({ defaultPath });
  },

  getDefaultBaseYmlPath: async (): Promise<string> => {
    if (!isTauri()) {
      return "";
    }
    return tauriInvoke<string>("get_default_base_yml_path");
  },

  launchEspanso: async (espansoPath?: string): Promise<void> => {
    if (!isTauri()) return;
    return tauriInvoke<void>("launch_espanso", {
      espansoPath: espansoPath ?? null,
    });
  },

  // 設定の読み込み（tauri-plugin-store 経由）
  getSettings: async (): Promise<AppSettings> => {
    if (!isTauri()) return { ...DEFAULT_SETTINGS };
    try {
      const { load } = await import("@tauri-apps/plugin-store");
      const store = await load("settings.json", { defaults: STORE_DEFAULTS, autoSave: true });
      const baseYmlPath = await store.get<string>("base_yml_path");
      const autostartEnabled = await store.get<boolean>("autostart_enabled");
      const espansoAutostart = await store.get<boolean>("espanso_autostart");
      const espansoPath = await store.get<string>("espanso_path");
      return {
        baseYmlPath: baseYmlPath ?? null,
        autostartEnabled: autostartEnabled ?? false,
        espansoAutostart: espansoAutostart ?? false,
        espansoPath: espansoPath ?? null,
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  },

  // 設定の保存（tauri-plugin-store 経由）
  saveSettings: async (settings: AppSettings): Promise<void> => {
    if (!isTauri()) return;
    const { load } = await import("@tauri-apps/plugin-store");
    const store = await load("settings.json", { defaults: STORE_DEFAULTS, autoSave: true });
    await store.set("base_yml_path", settings.baseYmlPath);
    await store.set("autostart_enabled", settings.autostartEnabled);
    await store.set("espanso_autostart", settings.espansoAutostart);
    await store.set("espanso_path", settings.espansoPath);
    await store.save();
  },

  // OS スタートアップ登録/解除
  enableAutostart: async (): Promise<void> => {
    if (!isTauri()) return;
    const { enable } = await import("@tauri-apps/plugin-autostart");
    await enable();
  },

  disableAutostart: async (): Promise<void> => {
    if (!isTauri()) return;
    const { disable } = await import("@tauri-apps/plugin-autostart");
    await disable();
  },

  isAutostartEnabled: async (): Promise<boolean> => {
    if (!isTauri()) return false;
    const { isEnabled } = await import("@tauri-apps/plugin-autostart");
    return isEnabled();
  },
};
