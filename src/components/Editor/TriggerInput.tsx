// Trigger テキスト入力フィールド
import { useId } from "react";
import { theme } from "../../styles/theme";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function TriggerInput({ value, onChange }: Props) {
  const inputId = useId();
  return (
    <div style={{ padding: "8px 16px" }}>
      <label
        htmlFor={inputId}
        style={{
          display: "block",
          fontSize: 11,
          color: theme.text.muted,
          marginBottom: 4,
        }}
      >
        Trigger
      </label>
      <input
        id={inputId}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        style={{
          width: "100%",
          padding: "6px 10px",
          border: `1px solid ${theme.border.default}`,
          borderRadius: 4,
          backgroundColor: theme.bg.tertiary,
          color: theme.text.primary,
          fontSize: 14,
          fontFamily: theme.font.mono,
          outline: "none",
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
