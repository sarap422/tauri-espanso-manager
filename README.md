# Espanso Manager

Espanso スニペット管理 GUI デスクトップアプリケーション。

Tauri 2.x + React 18 + TypeScript で構築。`base.yml` の直接読み書き・検索・ソート・編集を2ペインUIで行う。

## 機能

- **base.yml 直接読み書き** — Import/Export の手動操作不要
- **2ペインUI** — 左: スニペット一覧（検索・ソート・カテゴリフィルタ）、右: エディタ
- **検索** — trigger / replace の全文検索（部分一致、大文字小文字区別なし）
- **ソート** — トリガー名で A→Z / Z→A / 元の順序
- **カテゴリフィルタ** — プレフィックスによる自動分類（CSS, HTML, JS, PHP 等 14カテゴリ）
- **Import / Export** — YAML (.yml) / CSV (.csv) の読み書き
- **キーボードショートカット** — `Cmd/Ctrl + S` で上書き保存
- **設定画面** — base.yml パス設定、Espanso 自動起動、OS スタートアップ登録
- **ダークテーマ** — モノスペースフォントのコーディング向けUI

## 動作環境

- macOS 12 Monterey 以降（Apple Silicon / Intel）
- Windows 10 / 11

## セットアップ

### 前提条件

- Node.js 18+
- Rust stable（[rustup](https://rustup.rs/) で導入）
- Tauri の[前提条件](https://v2.tauri.app/start/prerequisites/)

### インストール

```bash
git clone https://github.com/your-username/tool-espanso-manager.git
cd tool-espanso-manager
npm install
```

## 開発

```bash
# Tauri 開発サーバー起動（ウィンドウ付き）
npm run tauri dev

# フロントエンドのみ起動（UIデバッグ用）
npm run dev
```

## テスト

```bash
# TypeScript テスト（Vitest）
npm run test

# ファイル保存時に自動テスト
npm run test:watch

# Rust テスト
cargo test --manifest-path src-tauri/Cargo.toml

# 全テスト（コミット前に必ず実行）
npm run test && cargo test --manifest-path src-tauri/Cargo.toml
```

## ビルド

```bash
# インストーラ生成（macOS: .dmg / Windows: .exe）
npm run tauri build
```

## プロジェクト構成

```
src/                    # フロントエンド（React + TypeScript）
├── lib/                # パーサー・シリアライザ・TauriBridge
├── hooks/              # カスタムフック（useSnippets, useFilter, useToast）
├── components/         # UIコンポーネント
│   ├── SnippetList/    # 左ペイン（一覧・検索・フィルタ）
│   ├── Editor/         # 右ペイン（編集・保存）
│   └── Settings/       # 設定モーダル
└── types/              # 型定義

src-tauri/              # バックエンド（Rust）
└── src/commands/       # Tauri コマンド（ファイルI/O、Espanso起動）

tests/                  # Vitest テスト（65テスト）
test-data/              # テスト用データ（base.yml, base_yml.csv）
```

## 技術的な注意事項

- 外部 YAML パーサーライブラリは不使用（Espanso 固有形式に特化した自前パーサー）
- `\r\n` を正確に保持（Windows 由来のスニペット対応）
- trigger の先頭スペースをトリムしない（Espanso の誤爆防止仕様）
- `invoke()` 直接呼び出し禁止 → `TauriBridge` 経由

## ライセンス

MIT
