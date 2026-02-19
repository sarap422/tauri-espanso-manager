// Espanso Manager メインアプリコンポーネント
import { useState, useEffect, useCallback } from "react";
import { useSnippets } from "./hooks/useSnippets";
import { useFilter } from "./hooks/useFilter";
import { useToast } from "./hooks/useToast";
import { TauriBridge } from "./lib/tauri-bridge";
import { Toast } from "./components/Toast";
import { Header } from "./components/Header";
import { SnippetList } from "./components/SnippetList/SnippetList";
import { Editor } from "./components/Editor/Editor";
import { SettingsModal } from "./components/Settings/SettingsModal";
import { theme } from "./styles/theme";
import type { AppSettings } from "./types/snippet";

function App() {
  const { toast, showToast } = useToast();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const {
    snippets,
    selectedIndex,
    isDirty,
    editTrigger,
    editReplace,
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
    setEditTrigger,
    setEditReplace,
  } = useSnippets(showToast);

  const {
    query,
    setQuery,
    sortOrder,
    toggleSort,
    selectedCategory,
    setSelectedCategory,
    filtered,
    filteredIndices,
  } = useFilter(snippets);

  // 初期化: 設定を読み込み → base.yml を自動読み込み → Espanso 自動起動
  useEffect(() => {
    const init = async () => {
      try {
        const settings = await TauriBridge.getSettings();
        let ymlPath = settings.baseYmlPath;

        // 設定にパスがなければデフォルトパスを使用
        if (!ymlPath) {
          ymlPath = await TauriBridge.getDefaultBaseYmlPath();
        }

        if (ymlPath) {
          const exists = await TauriBridge.fileExists(ymlPath);
          if (exists) {
            await loadFromPath(ymlPath);
          }
        }

        // Espanso 自動起動（設定が有効な場合）
        if (settings.espansoAutostart) {
          try {
            await TauriBridge.launchEspanso(settings.espansoPath ?? undefined);
          } catch {
            showToast("Espanso の自動起動に失敗しました", "warning");
          }
        }
      } catch {
        // Tauri 環境外では何もしない
      }
    };
    init();
  }, [loadFromPath, showToast]);

  // Cmd+S でファイル保存
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        saveToPath();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [saveToPath]);

  // コピー
  const handleCopy = useCallback(() => {
    if (!navigator.clipboard?.writeText) {
      showToast("コピーに失敗しました", "error");
      return;
    }
    navigator.clipboard.writeText(editReplace).then(
      () => showToast("コピーしました", "success"),
      () => showToast("コピーに失敗しました", "error"),
    );
  }, [editReplace, showToast]);

  // 削除（確認付き）
  const handleDelete = useCallback(() => {
    if (selectedIndex < 0) return;
    const trigger = snippets[selectedIndex]?.trigger ?? "";
    if (window.confirm(`"${trigger}" を削除しますか？`)) {
      remove();
    }
  }, [selectedIndex, snippets, remove]);

  // 設定保存時のコールバック
  const handleSettingsSaved = useCallback(
    async (settings: AppSettings) => {
      // base.yml パスが変更された場合、再読み込み
      if (settings.baseYmlPath) {
        try {
          const exists = await TauriBridge.fileExists(settings.baseYmlPath);
          if (exists) {
            await loadFromPath(settings.baseYmlPath);
          }
        } catch {
          // エラーは無視（トーストは別の箇所で表示）
        }
      }
    },
    [loadFromPath],
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        backgroundColor: theme.bg.primary,
        color: theme.text.primary,
        fontFamily: theme.font.mono,
      }}
    >
      <Toast toast={toast} />
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSettingsSaved={handleSettingsSaved}
        showToast={showToast}
      />
      <Header
        onImport={importFile}
        onExportYaml={exportYaml}
        onExportCsv={exportCsv}
        onSave={() => saveToPath()}
        onOpenSettings={() => setSettingsOpen(true)}
        isDirty={isDirty}
        snippetCount={snippets.length}
      />
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <SnippetList
          snippets={snippets}
          filtered={filtered}
          filteredIndices={filteredIndices}
          selectedIndex={selectedIndex}
          onSelect={select}
          query={query}
          onQueryChange={setQuery}
          sortOrder={sortOrder}
          onToggleSort={toggleSort}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onAdd={add}
        />
        <Editor
          trigger={editTrigger}
          replace={editReplace}
          selectedIndex={selectedIndex}
          totalCount={snippets.length}
          isDirty={isDirty}
          onTriggerChange={setEditTrigger}
          onReplaceChange={setEditReplace}
          onApply={applyEdit}
          onRevert={revert}
          onCopy={handleCopy}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}

export default App;
