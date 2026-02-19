# 03_development-workflow.md — Espanso Manager 開発/テスト方針（Tauri版）

## ⚠️ この文書の最優先原則

本プロジェクトは以下の **過去の失敗** を繰り返さないために、この方針書を定める。

```
❌ 過去の失敗：
- 最終段階まで統合テストなし → 1から作り直しになった
- エラーの原因と解決方法が記録されない → 同じ問題を繰り返した
- プロジェクトが進みすぎてから問題発覚 → 手遅れ
```

**絶対ルール:**

1. **テストなしで機能実装を進めない** — テストが先、実装が後
2. **ログを残さずに開発を進めない** — 実装・エラー・知見は都度記録する

この2点はすべての開発作業に優先する。

---

## 1. テスト駆動開発（TDD）の徹底

### 1.1 基本サイクル

```
① テストを書く（Red: 失敗するテストを先に書く）
    ↓
② 最小限の実装（Green: テストが通る最小のコードを書く）
    ↓
③ リファクタリング（Refactor: テストが通る状態を維持しつつ改善）
    ↓
④ CHANGELOG.md に記録
    ↓
⑤ コミット
```

### 1.2 テスト分類と対象

| テスト種別 | 対象 | ツール | タイミング | 必須度 |
|-----------|------|--------|-----------|-------|
| **ユニットテスト（TS）** | パーサー、シリアライザ、カテゴリ判定 | Vitest | 実装前に作成 | **必須** |
| **ユニットテスト（Rust）** | Tauri コマンドのロジック関数 | cargo test | 実装前に作成 | **必須** |
| **ラウンドトリップテスト** | YAML↔CSV 相互変換の整合性 | Vitest | パーサー/シリアライザ完成時 | **必須** |
| **コンポーネントテスト** | UIコンポーネントの表示・操作 | Vitest | コンポーネント実装時 | 推奨 |
| **統合テスト** | Import→編集→Export の一連の流れ | 手動 + Vitest | Phase完了時 | **必須** |

### 1.3 TypeScript テスト（Vitest）

#### パーサーテスト

```typescript
// tests/parser-yaml.test.ts
describe("parseYaml", () => {
  it("ダブルクォート値をパースできる", () => { ... });
  it("ブロックスカラー | をパースできる", () => { ... });
  it("ブロックスカラー |- をパースできる", () => { ... });
  it("triggerの先頭スペースを保持する", () => { ... });
  it("replace内の \\r\\n を正しく復元する", () => { ... });
});
```

#### シリアライザテスト

```typescript
// tests/serializer-yaml.test.ts
describe("toYaml", () => {
  it("単行replaceをダブルクォートで出力する", () => { ... });
  it("複数行replaceをブロックスカラーで出力する", () => { ... });
  it("ヘッダーにスキーマURLコメントを含む", () => { ... });
  it("特殊文字（\", \\）をエスケープする", () => { ... });
});
```

#### tauri-bridge のモック

`TauriBridge` を経由することで、Vitest でモック差し替えが可能。

```typescript
// tests/setup.ts
vi.mock("../src/lib/tauri-bridge", () => ({
  TauriBridge: {
    readFile: vi.fn(),
    writeFile: vi.fn(),
    fileExists: vi.fn().mockResolvedValue(true),
    getDefaultBaseYmlPath: vi.fn().mockResolvedValue("/mock/base.yml"),
    launchEspanso: vi.fn().mockResolvedValue(undefined),
  },
}));
```

### 1.4 Rust テスト（cargo test）

Tauri コマンドの純粋なロジック部分は `#[cfg(test)]` ブロックで直接テストする。`AppHandle` が必要な部分は純粋関数に切り出してテスト可能にする。

```rust
// src-tauri/src/commands/espanso.rs

/// AppHandleに依存しない純粋関数としてロジックを切り出す
fn build_default_base_yml_path(home_dir: &str, os: &str) -> String {
    match os {
        "macos" => format!("{}/Library/Application Support/espanso/match/base.yml", home_dir),
        "windows" => format!("{}/AppData/Roaming/espanso/match/base.yml", home_dir),
        _ => format!("{}/.config/espanso/match/base.yml", home_dir),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_default_path_macos() {
        let path = build_default_base_yml_path("/Users/testuser", "macos");
        assert_eq!(path, "/Users/testuser/Library/Application Support/espanso/match/base.yml");
    }

    #[test]
    fn test_default_path_windows() {
        let path = build_default_base_yml_path("C:/Users/testuser", "windows");
        assert_eq!(path, "C:/Users/testuser/AppData/Roaming/espanso/match/base.yml");
    }
}
```

### 1.5 ラウンドトリップテスト（最重要）

```typescript
// tests/roundtrip.test.ts

describe("ラウンドトリップ", () => {
  it("YAML を parseYaml → toYaml → parseYaml しても元データと一致する", () => {
    const original = parseYaml(yamlContent);
    const serialized = toYaml(original);
    const reparsed = parseYaml(serialized);
    expect(reparsed).toEqual(original);
  });

  it("CSV を parseCsv → toCsv → parseCsv しても元データと一致する", () => { ... });

  it("base.yml の全763件がラウンドトリップで欠損しない", () => {
    const original = parseYaml(realBaseYml);
    expect(original.length).toBe(763);
    const roundtripped = parseYaml(toYaml(original));
    expect(roundtripped.length).toBe(763);
    expect(roundtripped).toEqual(original);
  });
});
```

### 1.6 テスト実行コマンド

```bash
# TypeScript テスト（ファイル保存時に自動実行）
npm run test -- --watch

# TypeScript テスト（全件、コミット前）
npm run test

# Rust テスト
cargo test --manifest-path src-tauri/Cargo.toml

# 全テスト（コミット前に必ず実行）
npm run test && cargo test --manifest-path src-tauri/Cargo.toml
```

**テストが1つでも失敗している状態でコミットしない。**

---

## 2. 開発ログの継続的記録

### 2.1 ログファイル構成

```
logs/
├── CHANGELOG.md     # 開発進捗と実装内容の記録
├── ERRORLOG.md      # エラーと解決策の記録  
├── PATTERNS.md      # ベストプラクティス・パターンの記録
└── vibe/            # Vibe Logger出力
    └── vibe_YYYYMMDD.log
```

**3つのログはGit管理する。** コードと同じリポジトリに含め、コミット対象とする。

### 2.2 CHANGELOG.md — 開発進捗記録

```markdown
## 2026-XX-XX - Phase 1: パーサー/シリアライザ実装

### 実装内容
- CSV パーサー（独自タブ区切り形式対応）
- YAML パーサー（ダブルクォート + ブロックスカラー対応）

### テスト結果
- Vitestユニットテスト: 24/24 pass
- ラウンドトリップテスト: 全763件で欠損なし

### 技術的決定
- js-yaml 等の汎用YAMLパーサーは不採用（\r\n の扱いに問題）

### 次のステップ
- Phase 2: Tauri コマンド実装（file_io, espanso）
```

### 2.3 ERRORLOG.md — 問題と解決の記録

エラーや問題が発生したら **即座に** 記録する。後回しにしない。

```markdown
## 2026-XX-XX 14:30

### 問題: Tauri invoke で \r\n が \n に変換される
**症状**: Rust から返した文字列の \r\n が TypeScript 側で \n になる
**原因**: JSON シリアライズ時に Serde が改行コードを正規化していた
**解決**: Rust 側で文字列をバイト列として返し、フロントで TextDecoder で処理
**予防策**: invoke の返り値に \r\n を含むテストケースを追加
```

**4点セットを必ず埋める: 症状・原因・解決・予防策**

### 2.4 PATTERNS.md — 再利用可能なパターン

```markdown
## Tauri invoke のエラーハンドリング
### 問題
invoke は Rust の Err を TypeScript の例外として throw する。
try/catch を忘れると未ハンドルエラーになる。

### 解決パターン
TauriBridge の各関数に try/catch を統一で実装し、
エラーメッセージを日本語で整形して throw する。
```

## 🚀 Vibe Logger 統合システム

### Vibe Logger とは？
- ライブラリ: `vibelogger`
- GitHub: https://github.com/fladdict/vibe-logger
- AIコーディングエージェント用の構造化ログシステム
- ログからAIが自律的に状況を把握できる形式で出力
- デバッグ時には./logsの出力を参照する

### インストールと初期化

```
# Python でのインストール
pip install vibelogger
```

```
# Node.js でのインストール
npm install vibelogger
```

```javascript
// main.js の最上部
const { createFileLogger } = require('vibelogger');

// プロジェクト用ロガーの作成
const vibeLogger = createFileLogger('project-name');

// サーバー起動ログ
vibeLogger.info('app_startup', 'App starting', {
  context: {
    version: '1.0.0',
    platform: process.platform,
    nodeVersion: process.version,
    port: 3000
  },
    humanNote: 'アプリケーション起動時の環境情報',
    aiTodo: 'パフォーマンス改善の提案があれば記録'
});
```


---

## 3. Phase 分割と進め方

### 3.1 Phase 定義

| Phase | 内容 | 完了条件 |
|-------|------|---------|
| **Phase 0** | プロジェクト初期化 | `npm run tauri dev` でウィンドウが開く。Vitest と `cargo test` の両方が動く |
| **Phase 1** | パーサー/シリアライザ（TS） | Vitestユニットテスト全通過 + ラウンドトリップテスト全通過（実データ763件） |
| **Phase 2** | Tauri コマンド（Rust） | `read_file`, `write_file`, `file_exists`, `get_default_base_yml_path`, `launch_espanso` の実装とRustテスト通過 |
| **Phase 3** | フロントエンド統合 + 設定画面 | `TauriBridge` 経由でファイルの読み書きが動作。初回起動時のパス設定フローが動作 |
| **Phase 4** | UIコンポーネント（左ペイン） | SnippetList が検索・ソート・カテゴリフィルタに対応。手動動作確認OK |
| **Phase 5** | UIコンポーネント（右ペイン） | Editor が編集・保存（直接書き込み）・削除に対応。手動動作確認OK |
| **Phase 6** | 仕上げ + ビルド | スタートアップ登録、Espanso自動起動が動作。`npm run tauri build` でインストーラ生成 |

### 3.2 Phase 完了チェックリスト

```markdown
### Phase X 完了チェック

#### テスト
- [ ] 新規テスト作成済み（TypeScript / Rust どちらも）
- [ ] 既存テスト全通過（`npm run test && cargo test`）
- [ ] エッジケースのテスト追加済み

#### ログ
- [ ] CHANGELOG.md に実装内容・技術的決定を記録
- [ ] エラーがあれば ERRORLOG.md に4点セット記録
- [ ] 新しいパターンがあれば PATTERNS.md に記録

#### コード品質
- [ ] TypeScript の型エラーなし
- [ ] Rust の `cargo clippy` 警告なし
- [ ] 不要な console.log / println! の除去

#### Git
- [ ] 意味のある単位でコミット
- [ ] コミットメッセージに Phase 番号を含む
```

### 3.3 Phase 0 の進め方（Tauri 固有の初期化手順）

```
Step 1: Tauri プロジェクト生成
  → npm create tauri-app@latest espanso-manager
     -- --template react-ts
  → src-tauri/tauri.conf.json でウィンドウサイズ・タイトルを設定

Step 2: 依存関係の追加
  → npm install @tauri-apps/api @tauri-apps/plugin-dialog \
       @tauri-apps/plugin-store @tauri-apps/plugin-autostart
  → Cargo.toml に tauri-plugin-store, tauri-plugin-autostart を追加

Step 3: テスト環境の確認
  → npm run test が動くこと（Vitest）
  → cargo test が動くこと

Step 4: docs/ と test-data/ の配置
  → docs/espanso-manager.jsx（プロトタイプ）
  → test-data/base.yml, test-data/base_yml.csv

Step 5: logs/ の初期化
  → logs/CHANGELOG.md, ERRORLOG.md, PATTERNS.md を空ファイルで作成

Step 6: 動作確認コミット
  → "Phase 0: プロジェクト初期化（Tauri + React + TS + Vitest）"
```

---

## 4. Git 運用

### 4.1 コミットメッセージ形式

```
Phase X: 簡潔な説明

例:
Phase 0: プロジェクト初期化（Tauri + React + TS）
Phase 1: CSV パーサーのテスト作成
Phase 1: CSV パーサー実装
Phase 1: ラウンドトリップテスト通過
Phase 2: Tauri コマンド（read_file, write_file）実装
Phase 2: espanso 起動コマンドのテスト + 実装
```

### 4.2 コミット粒度

- **テスト作成** と **実装** は分けてコミット（テストが先にあった証跡を残す）
- **TypeScript のテスト/実装** と **Rust のテスト/実装** は別コミットにする
- **Phase 完了のログ更新** は独立したコミットにする

### 4.3 ブランチ戦略

小規模プロジェクトのため `main` ブランチで直接開発。Tauri プラグインの評価など大きな実験的変更が必要な場合のみフィーチャーブランチを切る。

---

## 5. デバッグ方針

### 5.1 問題発生時の対応フロー

```
問題発生
  │
  ├─ ① ERRORLOG.md を検索（過去に同じ問題がないか）
  │
  ├─ ② テストで再現
  │     TypeScript の問題 → Vitest で再現するテストを書く
  │     Rust の問題     → #[cfg(test)] で再現するテストを書く
  │
  ├─ ③ 最小限の修正（テストが Green になる修正）
  │
  ├─ ④ ERRORLOG.md に記録（4点セット）
  │
  └─ ⑤ コミット
```

### 5.2 Tauri 固有のデバッグ手順

| 問題の種類 | 確認方法 |
|-----------|---------|
| Rust コマンドのエラー | `npm run tauri dev` のターミナル出力（Rust の `eprintln!`） |
| invoke の型エラー | TypeScript 側のコンソール（DevTools）|
| ファイルパスの問題 | `get_default_base_yml_path` の戻り値をコンソールで確認 |
| プラグインの設定ミス | `tauri.conf.json` の `plugins` セクションを確認 |

### 5.3 やってはいけないこと

```
❌ テストを書かずに「とりあえず動くように」修正する
❌ エラーの原因を特定せずに場当たり的に修正する
❌ 問題を解決しても記録しない
❌ Tauri invoke を hooks やコンポーネントから直接呼ぶ（TauriBridge を経由すること）
❌ ファイルI/Oをフロントエンドのみで完結させようとする（必ずRust側に委ねる）
```

---

## 6. テストデータ

### 6.1 配置

```
test-data/
├── base.yml          # 実データ（763スニペット）
└── base_yml.csv      # 実データのCSV版
```

### 6.2 フィクスチャ例

```typescript
// tests/fixtures.ts

export const minimalYaml = `matches:
  - trigger: ":test;"
    replace: "hello"
`;

export const blockScalarYaml = `matches:
  - trigger: ":multi;"
    replace: |
      line1
      line2
      line3
`;

// \r\n を含むスニペット（Tauri経由の文字列に特に注意）
export const crlfCsv =
  'trigger: \t" :crlf;"\treplace:\t"line1\\r\\nline2"';
```

---

## 7. まとめ — 開発中に迷ったらこれを見る

```
✅ 実装したい機能がある
  → まずテストを書く（TS は Vitest、Rust は #[cfg(test)]）
  → テストが通ってから実装完了。

✅ エラーが出た
  → ERRORLOG.md を検索 → テストで再現 → 修正 → 記録

✅ Phase が終わった
  → チェックリスト確認 → CHANGELOG.md 更新 → コミット

✅ Tauri invoke から呼ぶ
  → 直接呼ばず TauriBridge を経由する

❌ テストなしで先に進もうとしている
  → 止まれ。テストを書け。

❌ エラーを直したが記録していない
  → 止まれ。ERRORLOG.md に書け。
```
