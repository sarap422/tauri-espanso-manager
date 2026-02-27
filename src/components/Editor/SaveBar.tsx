// 保存・元に戻す・コピー・削除バー
import { Save, Undo2, Copy, Trash2 } from "lucide-react";
import { theme } from "../../styles/theme";

interface Props {
  isDirty: boolean;
  onSave: () => void;
  onRevert: () => void;
  onCopy: () => void;
  onDelete: () => void;
}

const btnBase: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 5,
  padding: "5px 12px",
  border: `1px solid ${theme.border.default}`,
  borderRadius: 4,
  backgroundColor: "transparent",
  fontSize: 12,
  fontFamily: theme.font.mono,
  cursor: "pointer",
};

export function SaveBar({ isDirty, onSave, onRevert, onCopy, onDelete }: Props) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "8px 16px",
        borderTop: `1px solid ${theme.border.default}`,
      }}
    >
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          style={{
            ...btnBase,
            backgroundColor: isDirty ? theme.accent.blue : "transparent",
            color: isDirty ? "#fff" : theme.text.muted,
            borderColor: isDirty ? theme.accent.blue : theme.border.default,
          }}
          onClick={onSave}
          disabled={!isDirty}
        >
          <Save size={13} />
          {isDirty ? "● Apply" : "Apply"}
        </button>
        <button
          type="button"
          style={{
            ...btnBase,
            color: isDirty ? theme.text.secondary : theme.text.muted,
            borderColor: isDirty ? theme.border.default : theme.border.default,
          }}
          onClick={onRevert}
          disabled={!isDirty}
        >
          <Undo2 size={13} />
          Revert
        </button>
        <button
          type="button"
          style={{ ...btnBase, color: theme.text.secondary }}
          onClick={onCopy}
        >
          <Copy size={13} />
          Copy
        </button>
      </div>
      <button
        type="button"
        style={{ ...btnBase, color: theme.accent.red, borderColor: theme.accent.red + "44" }}
        onClick={onDelete}
      >
        <Trash2 size={13} />
        Delete
      </button>
    </div>
  );
}
