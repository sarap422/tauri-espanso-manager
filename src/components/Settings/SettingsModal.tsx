// 設定モーダルコンポーネント
// base.yml パス設定、Espanso 自動起動、OS スタートアップ登録
import { useState, useEffect, useCallback } from "react";
import { X, FolderOpen } from "lucide-react";
import { theme } from "../../styles/theme";
import { TauriBridge } from "../../lib/tauri-bridge";
import type { AppSettings } from "../../types/snippet";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSettingsSaved: (settings: AppSettings) => void;
  showToast: (message: string, type: "success" | "warning" | "error") => void;
}

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.6)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};

const modalStyle: React.CSSProperties = {
  backgroundColor: theme.bg.secondary,
  border: `1px solid ${theme.border.default}`,
  borderRadius: 8,
  width: 520,
  maxHeight: "80vh",
  overflow: "auto",
  padding: 24,
  fontFamily: theme.font.mono,
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  color: theme.text.secondary,
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "8px 10px",
  backgroundColor: theme.bg.tertiary,
  border: `1px solid ${theme.border.default}`,
  borderRadius: 4,
  color: theme.text.primary,
  fontSize: 13,
  fontFamily: theme.font.mono,
  boxSizing: "border-box",
};

const toggleRowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "10px 0",
  borderBottom: `1px solid ${theme.border.default}`,
};

const btnStyle: React.CSSProperties = {
  padding: "6px 16px",
  border: `1px solid ${theme.border.default}`,
  borderRadius: 4,
  backgroundColor: "transparent",
  color: theme.text.secondary,
  fontSize: 12,
  fontFamily: theme.font.mono,
  cursor: "pointer",
};

export function SettingsModal({ isOpen, onClose, onSettingsSaved, showToast }: Props) {
  const [settings, setSettings] = useState<AppSettings>({
    baseYmlPath: null,
    autostartEnabled: false,
    espansoAutostart: false,
    espansoPath: null,
  });
  const [loading, setLoading] = useState(true);

  // 設定を読み込む
  useEffect(() => {
    if (!isOpen) return;
    const loadSettings = async () => {
      setLoading(true);
      try {
        const saved = await TauriBridge.getSettings();
        setSettings(saved);
      } catch (e) {
        showToast(`設定の読み込みに失敗しました: ${e}`, "error");
      }
      setLoading(false);
    };
    loadSettings();
  }, [isOpen]);

  // base.yml パス選択
  const handlePickPath = useCallback(async () => {
    const path = await TauriBridge.pickFile();
    if (path) {
      setSettings((prev) => ({ ...prev, baseYmlPath: path }));
    }
  }, []);

  // 保存
  const handleSave = useCallback(async () => {
    // 設定の保存
    try {
      await TauriBridge.saveSettings(settings);
    } catch {
      showToast("設定の保存に失敗しました", "error");
      return;
    }

    onSettingsSaved(settings);
    showToast("設定を保存しました", "success");

    // OS スタートアップ登録の更新（失敗しても設定保存は維持）
    try {
      if (settings.autostartEnabled) {
        await TauriBridge.enableAutostart();
      } else {
        await TauriBridge.disableAutostart();
      }
    } catch {
      showToast("スタートアップ登録の更新に失敗しました", "warning");
    }

    onClose();
  }, [settings, onSettingsSaved, showToast, onClose]);

  // ESC キーで閉じる
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        {/* ヘッダー */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 20,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 16, color: theme.text.primary }}>設定</h2>
          <button
            style={{ ...btnStyle, padding: 4, border: "none" }}
            onClick={onClose}
            title="閉じる"
          >
            <X size={18} color={theme.text.secondary} />
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 20, color: theme.text.muted }}>
            読み込み中...
          </div>
        ) : (
          <>
            {/* base.yml パス */}
            <div style={{ marginBottom: 20 }}>
              <label style={labelStyle}>base.yml のパス</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  style={{ ...inputStyle, flex: 1 }}
                  type="text"
                  value={settings.baseYmlPath ?? ""}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, baseYmlPath: e.target.value || null }))
                  }
                  placeholder="パスを入力または選択..."
                />
                <button style={btnStyle} onClick={handlePickPath} title="ファイルを選択">
                  <FolderOpen size={14} />
                </button>
              </div>
            </div>

            {/* Espanso パス（オプション） */}
            <div style={{ marginBottom: 20 }}>
              <label style={labelStyle}>Espanso 実行ファイルのパス（空欄 = PATH から自動検出）</label>
              <input
                style={inputStyle}
                type="text"
                value={settings.espansoPath ?? ""}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, espansoPath: e.target.value || null }))
                }
                placeholder="空欄で自動検出"
              />
            </div>

            {/* トグル設定 */}
            <div style={{ marginBottom: 20 }}>
              <div style={toggleRowStyle}>
                <div>
                  <div style={{ fontSize: 13, color: theme.text.primary }}>
                    Espanso 自動起動
                  </div>
                  <div style={{ fontSize: 11, color: theme.text.muted, marginTop: 2 }}>
                    アプリ起動時に Espanso を自動的に起動する
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.espansoAutostart}
                  onChange={(v) => setSettings((prev) => ({ ...prev, espansoAutostart: v }))}
                />
              </div>

              <div style={{ ...toggleRowStyle, borderBottom: "none" }}>
                <div>
                  <div style={{ fontSize: 13, color: theme.text.primary }}>
                    OS スタートアップ登録
                  </div>
                  <div style={{ fontSize: 11, color: theme.text.muted, marginTop: 2 }}>
                    OS 起動時にアプリを自動的に起動する
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.autostartEnabled}
                  onChange={(v) => setSettings((prev) => ({ ...prev, autostartEnabled: v }))}
                />
              </div>
            </div>

            {/* ボタン */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button style={btnStyle} onClick={onClose}>
                キャンセル
              </button>
              <button
                style={{
                  ...btnStyle,
                  backgroundColor: theme.accent.blue,
                  color: "#fff",
                  borderColor: theme.accent.blue,
                }}
                onClick={handleSave}
              >
                保存
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// トグルスイッチコンポーネント
function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      style={{
        width: 40,
        height: 22,
        borderRadius: 11,
        border: "none",
        backgroundColor: checked ? theme.accent.blue : theme.bg.tertiary,
        cursor: "pointer",
        position: "relative",
        transition: "background-color 0.2s",
        flexShrink: 0,
      }}
      onClick={() => onChange(!checked)}
    >
      <div
        style={{
          width: 16,
          height: 16,
          borderRadius: "50%",
          backgroundColor: "#fff",
          position: "absolute",
          top: 3,
          left: checked ? 21 : 3,
          transition: "left 0.2s",
        }}
      />
    </button>
  );
}
