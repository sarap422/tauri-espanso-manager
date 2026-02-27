// Replace テキストエリア（Tab 入力対応）
import { useId, useRef } from "react";
import { theme } from "../../styles/theme";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function ReplaceArea({ value, onChange }: Props) {
  const textareaId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Tab キーでタブ文字を挿入
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = textareaRef.current;
      if (!ta) return;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const newValue = value.slice(0, start) + "\t" + value.slice(end);
      onChange(newValue);
      // カーソル位置を復元
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 1;
      });
    }
  };

  return (
    <div style={{ padding: "0 16px", flex: 1, display: "flex", flexDirection: "column" }}>
      <label
        htmlFor={textareaId}
        style={{
          display: "block",
          fontSize: 11,
          color: theme.text.muted,
          marginBottom: 4,
        }}
      >
        Replace
      </label>
      <textarea
        id={textareaId}
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        style={{
          flex: 1,
          resize: "none",
          padding: "8px 10px",
          border: `1px solid ${theme.border.default}`,
          borderRadius: 4,
          backgroundColor: theme.bg.tertiary,
          color: theme.text.primary,
          fontSize: 13,
          fontFamily: theme.font.mono,
          lineHeight: 1.6,
          whiteSpace: "pre",
          outline: "none",
          tabSize: 4,
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = theme.border.focus;
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = theme.border.default;
        }}
      />
    </div>
  );
}
