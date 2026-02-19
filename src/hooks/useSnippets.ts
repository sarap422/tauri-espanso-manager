// スニペット CRUD + ファイル保存の状態管理
import { useState, useCallback, useRef } from "react";
import type { Snippet } from "../types/snippet";
import { TauriBridge } from "../lib/tauri-bridge";
import { parseYaml } from "../lib/parser-yaml";
import { parseCsv } from "../lib/parser-csv";
import { toYaml } from "../lib/serializer-yaml";
import { toCsv } from "../lib/serializer-csv";

// pending edits を適用したスニペット配列を返すヘルパー
function withPendingEdits(
  snippets: Snippet[],
  selectedIndex: number,
  editTrigger: string,
  editReplace: string,
): Snippet[] {
  if (
    selectedIndex >= 0 &&
    selectedIndex < snippets.length &&
    (editTrigger !== snippets[selectedIndex]!.trigger ||
      editReplace !== snippets[selectedIndex]!.replace)
  ) {
    const updated = [...snippets];
    updated[selectedIndex] = { trigger: editTrigger, replace: editReplace };
    return updated;
  }
  return snippets;
}

interface UseSnippetsReturn {
  snippets: Snippet[];
  selectedIndex: number;
  baseYmlPath: string | null;
  editTrigger: string;
  editReplace: string;
  isDirty: boolean;
  loadFromPath: (path: string) => Promise<void>;
  saveToPath: (path?: string) => Promise<void>;
  importFile: () => Promise<void>;
  exportYaml: () => Promise<void>;
  exportCsv: () => Promise<void>;
  select: (index: number) => void;
  add: () => void;
  remove: () => void;
  applyEdit: () => boolean;
  revert: () => void;
  setEditTrigger: (value: string) => void;
  setEditReplace: (value: string) => void;
}

export function useSnippets(
  showToast: (message: string, type: "success" | "warning" | "error") => void,
): UseSnippetsReturn {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [baseYmlPath, setBaseYmlPath] = useState<string | null>(null);
  const [editTrigger, setEditTrigger] = useState("");
  const [editReplace, setEditReplace] = useState("");
  const isDirtyRef = useRef(false);
  const selectedIndexRef = useRef(-1);
  selectedIndexRef.current = selectedIndex;

  const isDirty =
    selectedIndex >= 0 &&
    selectedIndex < snippets.length &&
    (editTrigger !== snippets[selectedIndex]!.trigger ||
      editReplace !== snippets[selectedIndex]!.replace);

  // スニペット選択
  const select = useCallback(
    (index: number) => {
      const currentIdx = selectedIndexRef.current;

      // 未保存の変更がある場合は自動適用
      if (isDirtyRef.current && currentIdx >= 0) {
        if (!editTrigger.trim()) {
          showToast("trigger が空です", "warning");
          return;
        }
        setSnippets((prev) => {
          if (currentIdx >= prev.length) return prev;
          const next = [...prev];
          next[currentIdx] = { trigger: editTrigger, replace: editReplace };
          return next;
        });
      }

      setSelectedIndex(index);
      selectedIndexRef.current = index;
      // functional update で最新の snippets を参照
      setSnippets((prev) => {
        if (index >= 0 && index < prev.length) {
          setEditTrigger(prev[index]!.trigger);
          setEditReplace(prev[index]!.replace);
        }
        return prev;
      });
      isDirtyRef.current = false;
    },
    [editTrigger, editReplace, showToast],
  );

  // editTrigger/editReplace の変更を追跡
  const setEditTriggerWrapped = useCallback(
    (value: string) => {
      setEditTrigger(value);
      isDirtyRef.current = true;
    },
    [],
  );

  const setEditReplaceWrapped = useCallback(
    (value: string) => {
      setEditReplace(value);
      isDirtyRef.current = true;
    },
    [],
  );

  // ファイルから読み込み
  const loadFromPath = useCallback(
    async (path: string) => {
      try {
        const content = await TauriBridge.readFile(path);
        let parsed: Snippet[];
        if (path.endsWith(".csv")) {
          parsed = parseCsv(content);
        } else {
          parsed = parseYaml(content);
        }
        setSnippets(parsed);
        setBaseYmlPath(path);
        setSelectedIndex(parsed.length > 0 ? 0 : -1);
        if (parsed.length > 0) {
          setEditTrigger(parsed[0]!.trigger);
          setEditReplace(parsed[0]!.replace);
        }
        isDirtyRef.current = false;
        showToast(`${parsed.length} 件読み込み`, "success");
      } catch (e) {
        showToast(`読み込みエラー: ${e}`, "error");
      }
    },
    [showToast],
  );

  // ファイルに保存
  const saveToPath = useCallback(
    async (path?: string) => {
      const savePath = path ?? baseYmlPath;
      if (!savePath) {
        showToast("保存先が未設定です", "warning");
        return;
      }

      // 現在の編集を適用
      let current = snippets;
      if (isDirty && selectedIndex >= 0 && selectedIndex < snippets.length) {
        if (!editTrigger.trim()) {
          showToast("trigger が空です", "warning");
          return;
        }
        current = [...snippets];
        current[selectedIndex] = { trigger: editTrigger, replace: editReplace };
        setSnippets(current);
        isDirtyRef.current = false;
      }

      try {
        const content = savePath.endsWith(".csv")
          ? toCsv(current)
          : toYaml(current);
        await TauriBridge.writeFile(savePath, content);
        showToast("保存しました", "success");
      } catch (e) {
        showToast(`保存エラー: ${e}`, "error");
      }
    },
    [baseYmlPath, snippets, selectedIndex, editTrigger, editReplace, isDirty, showToast],
  );

  // インポート
  const importFile = useCallback(async () => {
    try {
      const path = await TauriBridge.pickFile();
      if (!path) return;
      await loadFromPath(path);
    } catch (e) {
      showToast(`インポートエラー: ${e}`, "error");
    }
  }, [loadFromPath, showToast]);

  // エクスポート YAML（pending edits を反映）
  const exportYaml = useCallback(async () => {
    try {
      const path = await TauriBridge.pickSavePath("snippets.yml");
      if (!path) return;
      const current = withPendingEdits(snippets, selectedIndex, editTrigger, editReplace);
      const content = toYaml(current);
      await TauriBridge.writeFile(path, content);
      showToast("YAML エクスポート完了", "success");
    } catch (e) {
      showToast(`エクスポートエラー: ${e}`, "error");
    }
  }, [snippets, selectedIndex, editTrigger, editReplace, showToast]);

  // エクスポート CSV（pending edits を反映）
  const exportCsv = useCallback(async () => {
    try {
      const path = await TauriBridge.pickSavePath("snippets.csv");
      if (!path) return;
      const current = withPendingEdits(snippets, selectedIndex, editTrigger, editReplace);
      const content = toCsv(current);
      await TauriBridge.writeFile(path, content);
      showToast("CSV エクスポート完了", "success");
    } catch (e) {
      showToast(`エクスポートエラー: ${e}`, "error");
    }
  }, [snippets, selectedIndex, editTrigger, editReplace, showToast]);

  // 追加
  const add = useCallback(() => {
    const newSnippet: Snippet = { trigger: " :new;", replace: "" };
    setSnippets((prev) => [...prev, newSnippet]);
    const newIndex = snippets.length;
    setSelectedIndex(newIndex);
    setEditTrigger(newSnippet.trigger);
    setEditReplace(newSnippet.replace);
    isDirtyRef.current = false;
  }, [snippets.length]);

  // 削除
  const remove = useCallback(() => {
    const currentIdx = selectedIndexRef.current;
    setSnippets((prev) => {
      if (currentIdx < 0 || currentIdx >= prev.length) return prev;
      const next = prev.filter((_, i) => i !== currentIdx);
      const newIndex = Math.min(currentIdx, next.length - 1);
      setSelectedIndex(newIndex);
      selectedIndexRef.current = newIndex;
      if (newIndex >= 0 && newIndex < next.length) {
        setEditTrigger(next[newIndex]!.trigger);
        setEditReplace(next[newIndex]!.replace);
      } else {
        setEditTrigger("");
        setEditReplace("");
      }
      isDirtyRef.current = false;
      return next;
    });
  }, []);

  // 編集を適用
  const applyEdit = useCallback((): boolean => {
    if (selectedIndex < 0 || selectedIndex >= snippets.length) return false;
    if (!editTrigger.trim()) {
      showToast("trigger が空です", "warning");
      return false;
    }
    setSnippets((prev) => {
      const next = [...prev];
      next[selectedIndex] = { trigger: editTrigger, replace: editReplace };
      return next;
    });
    isDirtyRef.current = false;
    return true;
  }, [selectedIndex, snippets.length, editTrigger, editReplace, showToast]);

  // 元に戻す
  const revert = useCallback(() => {
    if (selectedIndex >= 0 && selectedIndex < snippets.length) {
      setEditTrigger(snippets[selectedIndex]!.trigger);
      setEditReplace(snippets[selectedIndex]!.replace);
      isDirtyRef.current = false;
    }
  }, [selectedIndex, snippets]);

  return {
    snippets,
    selectedIndex,
    baseYmlPath,
    editTrigger,
    editReplace,
    isDirty,
    loadFromPath,
    saveToPath,
    importFile,
    exportYaml,
    exportCsv,
    select,
    add,
    remove,
    applyEdit,
    revert,
    setEditTrigger: setEditTriggerWrapped,
    setEditReplace: setEditReplaceWrapped,
  };
}
