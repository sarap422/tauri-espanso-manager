// ヘッダーコンポーネント（Import / Export / Save / 設定ボタン）
import { Import, Download, FileText, Save, Settings } from "lucide-react";
import { theme } from "../styles/theme";

interface Props {
  onImport: () => void;
  onExportYaml: () => void;
  onExportCsv: () => void;
  onSave: () => void;
  onOpenSettings: () => void;
  isDirty: boolean;
  snippetCount: number;
}

const btnStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  padding: "5px 12px",
  border: `1px solid ${theme.border.default}`,
  borderRadius: 4,
  backgroundColor: "transparent",
  color: theme.text.secondary,
  fontSize: 12,
  fontFamily: theme.font.mono,
  cursor: "pointer",
};

export function Header({ onImport, onExportYaml, onExportCsv, onSave, onOpenSettings, isDirty, snippetCount }: Props) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: theme.layout.headerHeight,
        padding: "0 16px",
        borderBottom: `1px solid ${theme.border.default}`,
        backgroundColor: theme.bg.secondary,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: theme.text.primary }}>
          Espanso Manager
        </span>
        <span style={{ fontSize: 11, color: theme.text.muted }}>
          {snippetCount} {snippetCount === 1 ? "snippet" : "snippets"}
        </span>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button style={btnStyle} onClick={onImport} title="Import">
          <Import size={14} />
          Import
        </button>
        <button style={btnStyle} onClick={onExportYaml} title="Export YAML">
          <Download size={14} />
          .yml
        </button>
        <button style={btnStyle} onClick={onExportCsv} title="Export CSV">
          <FileText size={14} />
          .csv
        </button>
        <button
          style={{
            ...btnStyle,
            backgroundColor: isDirty ? theme.accent.blue : "transparent",
            color: isDirty ? "#fff" : theme.text.secondary,
            borderColor: isDirty ? theme.accent.blue : theme.border.default,
          }}
          onClick={onSave}
          title="Save (Cmd+S)"
        >
          <Save size={14} />
          {isDirty ? "● Save" : "Save"}
        </button>
        <button style={btnStyle} onClick={onOpenSettings} title="設定" aria-label="設定">
          <Settings size={14} />
        </button>
      </div>
    </header>
  );
}
