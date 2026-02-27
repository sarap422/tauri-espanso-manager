// エディタ上部のメタ情報バー
import { getCategory } from "../../lib/category";
import { countStats } from "../../lib/ui-text";
import { theme } from "../../styles/theme";

interface Props {
  trigger: string;
  replace: string;
  index: number;
  total: number;
}

export function EditorBar({ trigger, replace, index, total }: Props) {
  const category = getCategory(trigger);
  const stats = countStats(replace);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "6px 16px",
        borderBottom: `1px solid ${theme.border.default}`,
        fontSize: 11,
        color: theme.text.muted,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            padding: "1px 6px",
            borderRadius: 3,
            backgroundColor: category.color + "22",
            color: category.color,
            fontSize: 11,
          }}
        >
          {category.label}
        </span>
        <span>#{index + 1} / {total}</span>
      </div>
      <span>
        {stats.lines} lines, {stats.chars} chars
      </span>
    </div>
  );
}
