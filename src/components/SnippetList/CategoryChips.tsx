// カテゴリフィルタチップコンポーネント
import { getAllCategories } from "../../lib/category";
import { theme } from "../../styles/theme";

interface Props {
  selected: string | null;
  onSelect: (label: string | null) => void;
}

const categories = getAllCategories();

export function CategoryChips({ selected, onSelect }: Props) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 4,
        padding: "6px 12px",
        borderBottom: `1px solid ${theme.border.default}`,
      }}
    >
      <Chip
        label="All"
        color={theme.text.muted}
        active={selected === null}
        onClick={() => onSelect(null)}
      />
      {categories.map((cat) => (
        <Chip
          key={cat.label}
          label={cat.icon}
          color={cat.color}
          active={selected === cat.label}
          onClick={() => onSelect(selected === cat.label ? null : cat.label)}
          title={cat.label}
        />
      ))}
    </div>
  );
}

function Chip({
  label,
  color,
  active,
  onClick,
  title,
}: {
  label: string;
  color: string;
  active: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title ?? label}
      style={{
        padding: "1px 7px",
        borderRadius: 3,
        border: `1px solid ${active ? color : theme.border.default}`,
        backgroundColor: active ? color + "22" : "transparent",
        color: active ? color : theme.text.muted,
        fontSize: 11,
        fontFamily: theme.font.mono,
        cursor: "pointer",
        lineHeight: "18px",
      }}
    >
      {label}
    </button>
  );
}
