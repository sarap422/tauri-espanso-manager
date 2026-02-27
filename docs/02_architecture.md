# 02_architecture.md — Espanso Manager システム設計書（Tauri版）

## 1. 技術スタック

| レイヤー | 技術 | 理由 |
|---------|------|------|
| デスクトップフレームワーク | **Tauri 2.x** | Rust製でバンドルサイズ小（〜5MB）。Espanso 本体と同じ言語 |
| フロントエンド | **React 18 + TypeScript** | v1 Web版からの移行コスト最小。プロトタイプが React で実装済み |
| ビルドツール | **Vite** | Tauri 公式テンプレートで標準採用 |
| バックエンド | **Rust** | ファイルI/O、プロセス起動、OS連携を担当 |
| 言語（Rust側） | **Rust stable** | Tauri 2.x が要求するバージョンに従う |
| テスト（TS） | **Vitest** | Vite統合。パーサー等のユニットテスト |
| テスト（Rust） | **`#[cfg(test)]` + cargo test** | Rust標準テスト。Tauri コマンドのロジックをテスト |
| アイコン | **lucide-react** | v1 Web版で使用済み |
| 設定永続化 | **tauri-plugin-store** | JSON ベースのキー/バリューストア |
| スタートアップ登録 | **tauri-plugin-autostart** | macOS/Windows 両対応 |

> **注**: 外部YAMLパーサーライブラリ（js-yaml 等）は使用しない。Espanso 固有フォーマットに特化した自前パーサーで対応（`\r\n` の扱いに問題が出るため）。

---

## 2. アーキテクチャ概観

```
┌─────────────────────────────────────────────────────────┐
│  Tauri App                                               │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Frontend (WebView — React + TypeScript + Vite)   │  │
│  │                                                   │  │
│  │   src/                                            │  │
│  │   ├── lib/  (parser-yaml, parser-csv, ...)        │  │
│  │   ├── hooks/ (useSnippets, useFilter, ...)        │  │
│  │   └── components/ (Header, SnippetList, Editor)   │  │
│  │                                                   │  │
│  │   ↑↓ invoke() / listen()                          │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Backend (Rust — Tauri Core)                      │  │
│  │                                                   │  │
│  │   src-tauri/src/                                  │  │
│  │   ├── main.rs          (エントリーポイント)         │  │
│  │   ├── commands/        (Tauri コマンド)            │  │
│  │   │   ├── file_io.rs   (read/write/pick)          │  │
│  │   │   ├── espanso.rs   (espanso プロセス起動)      │  │
│  │   │   └── settings.rs  (設定読み書き)              │  │
│  │   └── lib.rs                                      │  │
│  │                                                   │  │
│  │   OS APIs: fs, process::Command, autostart        │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
└─────────────────────────────────────────────────────────┘
         ↓
   base.yml / espanso process / OS settings
```

**責務の分担**:
- **Rust側**: ファイルシステムアクセス、プロセス起動、OS連携（スタートアップ登録）、設定の永続化
- **TypeScript側**: YAML/CSVのパース・シリアライズ、UIの状態管理・レンダリング、カテゴリ判定

---

## 3. ディレクトリ構成

```
tool-espanso-manager/
├── package.json
├── tsconfig.json
├── vite.config.ts
│
├── src/                          # フロントエンド（TypeScript/React）
│   ├── main.tsx
│   ├── App.tsx
│   ├── types/
│   │   └── snippet.ts
│   ├── lib/
│   │   ├── parser-csv.ts
│   │   ├── parser-yaml.ts
│   │   ├── serializer-csv.ts
│   │   ├── serializer-yaml.ts
│   │   ├── category.ts
│   │   └── tauri-bridge.ts       # invoke() ラッパー（型付き）
│   ├── hooks/
│   │   ├── useSnippets.ts        # スニペット CRUD + ファイル保存
│   │   ├── useFilter.ts
│   │   └── useToast.ts
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── SnippetList/
│   │   │   ├── SnippetList.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   ├── CategoryChips.tsx
│   │   │   └── SnippetItem.tsx
│   │   ├── Editor/
│   │   │   ├── Editor.tsx
│   │   │   ├── EditorBar.tsx
│   │   │   ├── TriggerInput.tsx
│   │   │   ├── ReplaceArea.tsx
│   │   │   └── SaveBar.tsx
│   │   ├── Settings/
│   │   │   └── SettingsModal.tsx  # base.yml パス設定、各種オプション
│   │   └── Toast.tsx
│   └── styles/
│       ├── globals.css
│       └── theme.ts
│
├── src-tauri/                    # バックエンド（Rust）
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   ├── icons/                    # アプリアイコン（各サイズ）
│   └── src/
│       ├── main.rs               # エントリーポイント
│       ├── lib.rs                # コマンド登録
│       └── commands/
│           ├── file_io.rs        # read_file, write_file, file_exists, pick_file
│           ├── espanso.rs        # launch_espanso, get_default_base_yml_path
│           └── settings.rs       # get_settings, set_settings（store プラグイン経由）
│
├── tests/                         # フロントエンドテスト（Vitest）
│   ├── parser-csv.test.ts
│   ├── parser-yaml.test.ts
│   ├── serializer-csv.test.ts
│   ├── serializer-yaml.test.ts
│   ├── category.test.ts
│   ├── roundtrip.test.ts
│   └── fixtures.ts
│
├── src-tauri/src/commands/       # Rustテスト（各ファイル内 #[cfg(test)]）
│
├── match/
│   └── sample-base.yml          # サンプルデータ（763スニペット）
│
├── logs/
│   ├── CHANGELOG.md
│   ├── ERRORLOG.md
│   └── PATTERNS.md
│
└── docs/
    ├── 01_requirements.md
    ├── 02_architecture.md
    ├── 03_development-workflow.md
    └── espanso-manager.jsx       # v1 プロトタイプ（参考実装）
```

---

## 4. Tauri コマンド（Rust バックエンド）

### 4.1 file_io.rs

```rust
#[tauri::command]
pub async fn read_file(path: String) -> Result<String, String> {
    std::fs::read_to_string(&path)
        .map_err(|e| format!("ファイル読み込みエラー: {}", e))
}

#[tauri::command]
pub async fn write_file(path: String, content: String) -> Result<(), String> {
    std::fs::write(&path, content.as_bytes())
        .map_err(|e| format!("ファイル書き込みエラー: {}", e))
}

#[tauri::command]
pub async fn file_exists(path: String) -> bool {
    std::path::Path::new(&path).exists()
}

#[tauri::command]
pub async fn pick_file(
    app: tauri::AppHandle,
    filters: Vec<FileFilter>,
) -> Result<Option<String>, String>
// tauri::api::dialog::FileDialogBuilder を使用

#[tauri::command]
pub async fn pick_save_path(
    app: tauri::AppHandle,
    default_name: String,
) -> Result<Option<String>, String>
```

### 4.2 espanso.rs

```rust
#[tauri::command]
pub fn get_default_base_yml_path() -> String {
    // macOS: ~/Library/Application Support/espanso/match/base.yml
    // Windows: %APPDATA%\espanso\match\base.yml
}

#[tauri::command]
pub async fn launch_espanso(espanso_path: Option<String>) -> Result<(), String> {
    // espanso_path が None の場合は PATH から "espanso" を解決
    // macOS: espanso start
    // Windows: espanso service start --unmanaged
    // 既に起動中の場合はスキップ（エラーにしない）
}
```

### 4.3 settings.rs（tauri-plugin-store 経由）

設定は `tauri-plugin-store` が管理する。`src/lib/tauri-bridge.ts` 側で型付きアクセサを提供する。

---

## 5. フロントエンド（TypeScript/React）

### 5.1 tauri-bridge.ts — invoke() の型付きラッパー

```typescript
// src/lib/tauri-bridge.ts
import { invoke } from "@tauri-apps/api/core";
import { open, save } from "@tauri-apps/plugin-dialog";

export const TauriBridge = {
  readFile: (path: string): Promise<string> =>
    invoke("read_file", { path }),

  writeFile: (path: string, content: string): Promise<void> =>
    invoke("write_file", { path, content }),

  fileExists: (path: string): Promise<boolean> =>
    invoke("file_exists", { path }),

  pickFile: (filters?: DialogFilter[]): Promise<string | null> =>
    open({ filters }) as Promise<string | null>,

  pickSavePath: (defaultPath: string): Promise<string | null> =>
    save({ defaultPath }),

  getDefaultBaseYmlPath: (): Promise<string> =>
    invoke("get_default_base_yml_path"),

  launchEspanso: (espansoPath?: string): Promise<void> =>
    invoke("launch_espanso", { espansoPath: espansoPath ?? null }),
};
```

すべての Tauri 呼び出しはこのファイルを経由する。コンポーネントや hooks が `invoke()` を直接呼ばない。これにより、テスト時にモックしやすくなる。

### 5.2 useSnippets.ts — スニペット管理 + ファイル保存

```typescript
interface UseSnippetsReturn {
  // データ
  snippets: Snippet[];
  selectedIndex: number;
  baseYmlPath: string | null;

  // 編集中の値
  editTrigger: string;
  editReplace: string;
  isDirty: boolean;

  // ファイル操作
  loadFromPath: (path: string) => Promise<void>;
  saveToPath: (path?: string) => Promise<void>;  // path 省略時は baseYmlPath に上書き
  importFile: () => Promise<void>;               // ダイアログ → 読み込み
  exportYaml: () => Promise<void>;               // ダイアログ → 書き出し
  exportCsv: () => Promise<void>;

  // CRUD
  select: (index: number) => void;
  add: () => void;
  remove: () => void;
  save: () => void;
  revert: () => void;
  setEditTrigger: (value: string) => void;
  setEditReplace: (value: string) => void;
}
```

### 5.3 コンポーネントツリー

```
App
├── Toast
├── Header
│   ├── [Import ボタン]
│   ├── [Export .yml ボタン]
│   ├── [Export .csv ボタン]
│   └── [設定ボタン → SettingsModal]
├── SettingsModal（条件表示）
│   ├── base.yml パス設定
│   ├── Espanso 自動起動トグル
│   └── スタートアップ登録トグル
└── MainLayout (2ペイン)
    ├── SnippetList (左ペイン: 380px)
    │   ├── SearchBar
    │   ├── CategoryChips
    │   ├── SnippetItem × N
    │   └── [フッター: 件数表示]
    └── Editor (右ペイン: flex)
        ├── EditorBar
        ├── TriggerInput
        ├── ReplaceArea
        └── SaveBar
```

---

## 6. 型定義

```typescript
// src/types/snippet.ts

export interface Snippet {
  trigger: string;
  replace: string;
}

export interface Category {
  label: string;
  color: string;
  icon: string;
}

export type SortOrder = "none" | "asc" | "desc";

export interface Toast {
  message: string;
  type: "success" | "warning" | "error";
}

export interface AppSettings {
  baseYmlPath: string | null;
  autostartEnabled: boolean;
  espansoAutostart: boolean;
  espansoPath: string | null;
}
```

---

## 7. ビルド・開発

### 7.1 コマンド一覧

```bash
# 開発サーバー起動（Tauri ウィンドウ付き）
npm run tauri dev

# プロダクションビルド（インストーラ生成）
npm run tauri build

# フロントエンドのみ（UIデバッグ用）
npm run dev

# TypeScript テスト（Vitest）
npm run test
npm run test -- --watch

# Rust テスト
cargo test --manifest-path src-tauri/Cargo.toml
```

### 7.2 フロントエンド依存関係

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "lucide-react": "^0.460.0",
    "@tauri-apps/api": "^2.0.0",
    "@tauri-apps/plugin-dialog": "^2.0.0",
    "@tauri-apps/plugin-store": "^2.0.0",
    "@tauri-apps/plugin-autostart": "^2.0.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.0.0",
    "@tauri-apps/cli": "^2.0.0",
    "typescript": "^5.6.0",
    "vite": "^6.0.0",
    "vitest": "^2.0.0"
  }
}
```

### 7.3 Rust 依存関係（Cargo.toml）

```toml
[dependencies]
tauri = { version = "2", features = ["devtools"] }
tauri-plugin-store = "2"
tauri-plugin-autostart = "2"
serde = { version = "1", features = ["derive"] }
serde_json = "1"

[build-dependencies]
tauri-build = { version = "2", features = [] }
```

---

## 8. テスト方針

### 8.1 TypeScript テスト（Vitest）

パーサーとシリアライザはロジックが複雑なため、ユニットテストを重点的に書く。`TauriBridge` はテスト時にモックする。

| モジュール | テスト観点 |
|-----------|-----------|
| `parser-csv` | 正常行パース、エスケープ復元、空行スキップ |
| `parser-yaml` | ダブルクォート値、ブロックスカラー、`\r\n` 保持 |
| `serializer-yaml` | 単行→クォート出力、複数行→ブロックスカラー |
| `serializer-csv` | タブ区切り形式、エスケープ |
| `category` | 全プレフィックスの判定、優先順位（`::` > `:`）、General フォールバック |

### 8.2 Rust テスト（#[cfg(test)]）

各コマンドのロジック部分を Rust 標準テストで検証する。Tauri の `AppHandle` が不要な純粋関数は直接テストできる。

```rust
// src-tauri/src/commands/espanso.rs

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_default_base_yml_path_macos() {
        // macOS のデフォルトパスが正しく生成されること
    }

    #[test]
    fn test_default_base_yml_path_windows() {
        // Windows のデフォルトパスが正しく生成されること
    }
}
```

### 8.3 ラウンドトリップテスト

```typescript
// tests/roundtrip.test.ts（v1 Web版から変更なし）

describe("ラウンドトリップ", () => {
  it("YAML を parseYaml → toYaml → parseYaml しても元データと一致する", ...);
  it("CSV を parseCsv → toCsv → parseCsv しても元データと一致する", ...);
  it("base.yml の全763件がラウンドトリップで欠損しない", ...);
});
```

---

## 9. 既知の制約・注意点

1. **`\r\n` の保持**: Windows 由来の `\r\n` を含むスニペットが多数。パース・シリアライズの双方で正確に保持すること
2. **trigger の先頭スペース**: 多くのトリガーが ` :xxx;` のように先頭スペースを含む（Espanso の誤爆防止）。絶対にトリムしないこと
3. **YAML パーサーの対象**: `matches:` 配列内の `trigger` / `replace` ペアのみ。`word:`, `regex:`, `form:` は非対応
4. **Tauri の invoke は非同期**: フロントエンドからのファイル操作はすべて `async/await` になる
5. **ブラウザ API は使用不可**: `FileReader`, `Blob`, `URL.createObjectURL` は Tauri WebView 内で動作するが、ファイル操作は Rust 側に統一すること

---

## 10. 参考ファイル

| ファイル | 説明 |
|---------|------|
| `docs/espanso-manager.jsx` | v1 プロトタイプ実装（React 単一コンポーネント、724行）。パーサー・シリアライザ・UIの参考実装 |
| `test-data/base.yml` | 実データ（1567行、約763スニペット）。テスト用データとしても使用 |
| `test-data/base_yml.csv` | 実データのCSV版（763行）。CSV パーサーのテストデータ |
