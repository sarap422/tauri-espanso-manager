// 右ペイン: エディタコンポーネント
import { EditorBar } from "./EditorBar";
import { TriggerInput } from "./TriggerInput";
import { ReplaceArea } from "./ReplaceArea";
import { SaveBar } from "./SaveBar";
import { theme } from "../../styles/theme";

interface Props {
  trigger: string;
  replace: string;
  selectedIndex: number;
  totalCount: number;
  isDirty: boolean;
  onTriggerChange: (value: string) => void;
  onReplaceChange: (value: string) => void;
  onApply: () => void;
  onRevert: () => void;
  onCopy: () => void;
  onDelete: () => void;
}

export function Editor({
  trigger,
  replace,
  selectedIndex,
  totalCount,
  isDirty,
  onTriggerChange,
  onReplaceChange,
  onApply,
  onRevert,
  onCopy,
  onDelete,
}: Props) {
  if (selectedIndex < 0) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: theme.text.muted,
          fontSize: 14,
        }}
      >
        スニペットを選択してください
      </div>
    );
  }

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        backgroundColor: theme.bg.secondary,
        height: "100%",
      }}
    >
      <EditorBar
        trigger={trigger}
        replace={replace}
        index={selectedIndex}
        total={totalCount}
      />
      <TriggerInput value={trigger} onChange={onTriggerChange} />
      <ReplaceArea value={replace} onChange={onReplaceChange} />
      <SaveBar
        isDirty={isDirty}
        onSave={onApply}
        onRevert={onRevert}
        onCopy={onCopy}
        onDelete={onDelete}
      />
    </div>
  );
}
