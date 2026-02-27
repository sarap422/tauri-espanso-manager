# Espanso Manager

[Espanso](https://espanso.org/) のスニペット定義ファイル `base.yml` を GUI で管理するデスクトップアプリケーション。

aText ライクな2ペイン構成で、コードエディタを開かずにスニペットの検索・編集・追加・削除が完結します。

![Espanso Manager スクリーンショット](docs/img/screenshot1.png)

## 特徴

- **base.yml 直接読み書き** — 設定したパスの `base.yml` を自動で読み込み、`Cmd+S` で上書き保存
- **高速検索** — trigger / replace の全文検索（部分一致・大文字小文字区別なし）
- **カテゴリフィルタ** — プレフィックスで自動分類（CSS Prop, HTML, JavaScript, PHP, WordPress 等 14カテゴリ）
- **ソート** — トリガー名 A→Z / Z→A / 元の順序の3状態トグル
- **Import / Export** — YAML・CSV の読み書き対応
- **OS スタートアップ登録** — ログイン時のアプリ自動起動に対応

## 動作環境

| OS | バージョン |
|----|-----------|
| macOS | 12 Monterey 以降（Apple Silicon / Intel） |
| Windows | 10 / 11 |

---

## インストール

### macOS

1. [Releases](https://github.com/sarap422/tauri-espanso-manager/releases) から `Espanso Manager_x.x.x_aarch64.dmg`（Apple Silicon）または `x64.dmg`（Intel）をダウンロード
2. DMG を開き、`Espanso Manager` を `Applications` フォルダにドラッグ&ドロップ
3. 初回起動時に「開発元が未確認」の警告が出る場合:
   - `システム設定` > `プライバシーとセキュリティ` を開く
   - 「"Espanso Manager" は開発元を確認できないため...」の横にある `このまま開く` をクリック

### Windows

1. [Releases](https://github.com/sarap422/tauri-espanso-manager/releases) から `Espanso Manager_x.x.x_x64-setup.exe` をダウンロード
2. インストーラを実行

### 初回起動

1. アプリを起動すると、Espanso の `base.yml` をデフォルトパスから自動で読み込みます
2. ファイルが見つからない場合は設定画面からパスを手動で指定してください

---

## base.yml のデフォルトパス

| OS | パス |
|----|------|
| macOS | `~/Library/Application Support/espanso/match/base.yml` |
| Windows | `%APPDATA%\espanso\match\base.yml` |

macOS の場合、`~` はホームディレクトリ（例: `/Users/ユーザー名`）を意味します。

実際のパスの例:

```
macOS:   /Users/sara-hina/Library/Application Support/espanso/match/base.yml
Windows: C:\Users\Username\AppData\Roaming\espanso\match\base.yml
```

> `Application Support` フォルダは Finder では非表示です。`Cmd+Shift+G` でパスを直接入力するか、ターミナルで `open ~/Library/Application\ Support/espanso/match/` を実行してください。

---

## base.yml の書式について

Espanso Manager は `base.yml` を独自パーサーで読み書きします。Espanso が正しく動作するためには、YAML の書式ルールに従う必要があります。

### 基本構造

```yaml
matches:

  - trigger: " :ai;"
    replace: "align-items: center;"
```

### 重要な書式ルール

#### 1. trigger の先頭スペース

多くのトリガーは **先頭に半角スペース** を含みます（例: `" :ai;"`）。これは Espanso の誤爆防止のための仕様です。

```yaml
# ✅ 正しい — ダブルクォートで囲む
- trigger: " :ai;"
  replace: "align-items: center;"

# ❌ 誤り — クォートなしだと先頭スペースが無視される
- trigger:  :ai;
  replace: align-items: center;
```

**ダブルクォート `"..."` で囲まれていない値は、先頭・末尾のスペースが YAML パーサーに無視されます。**

#### 2. replace の複数行（ブロックスカラー）

複数行のスニペットは `replace: |` の後にインデントして記述します。

```yaml
  - trigger: " <pic;"
    replace: |
      <picture>
      	<source srcset="" type="image/webp" />
      	<img src="" alt="" width="" height="" loading="lazy" />
      </picture>
```

**ブロックスカラーのルール:**
- `replace: |` の行には値を書かない（`|` の後は改行）
- 内容は `replace:` より深いインデント（6スペース）で記述する
- **すべての行のインデントが揃っていること**（最初の行のインデントが基準になる）
- 末尾に改行を含めない場合は `replace: |-` を使う

```yaml
# ✅ 正しい — インデントが揃っている（6スペース）
    replace: |
      line1
      line2
      line3

# ❌ 誤り — インデントが揃っていない
    replace: |
      line1
    line2
        line3
```

#### 3. ダブルクォート内のエスケープ

ダブルクォート形式では、特殊文字をエスケープする必要があります。

| 文字 | エスケープ | 説明 |
|------|----------|------|
| `"` | `\"` | ダブルクォート |
| `\` | `\\` | バックスラッシュ |
| 改行 | `\n` | LF |
| 復帰+改行 | `\r\n` | CRLF（Windows改行） |
| タブ | `\t` | タブ文字 |

```yaml
# HTML の属性を含む例
- trigger: " <a;"
  replace: "<a href=\"\"></a>"

# 改行を含む例（ダブルクォート形式）
- trigger: " :crlf;"
  replace: "line1\r\nline2"
```

#### 4. インデントのまとめ

```yaml
matches:                          # ← インデントなし
                                  # ← 空行（任意）
  - trigger: " :keyword;"        # ← 2スペース + ハイフン
    replace: "value"              # ← 4スペース
                                  # ← 空行（任意）
  - trigger: " :multi;"          # ← 2スペース + ハイフン
    replace: |                    # ← 4スペース
      line1                       # ← 6スペース（ブロック内容）
      line2                       # ← 6スペース（揃える）
```

---

## トラブルシューティング

### Espanso がスニペットを認識しない

- `base.yml` の保存パスが正しいか確認してください（設定画面で確認可能）
- Espanso を再起動してください: ターミナルで `espanso restart`
- `base.yml` を直接テキストエディタで開き、YAML の構文エラーがないか確認してください

### 保存後にスニペットが動作しなくなった

YAML の書式が崩れている可能性があります。よくある原因:

1. **ブロックスカラーのインデントずれ** — `replace: |` の後の行が正しくインデントされていない
2. **クォートの不一致** — ダブルクォートが閉じられていない
3. **特殊文字のエスケープ漏れ** — `"` や `\` がそのまま入っている

ターミナルで構文チェックできます:

```bash
# Espanso の設定を検証
espanso match list

# YAML の構文チェック（Python が必要）
python3 -c "import yaml; yaml.safe_load(open('$HOME/Library/Application Support/espanso/match/base.yml'))"
```

### macOS で「開発元が未確認」と表示される

`システム設定` > `プライバシーとセキュリティ` > `このまま開く` をクリックしてください。

### macOS で base.yml の場所がわからない

Finder で `Cmd+Shift+G` を押し、以下を入力してください:

```
~/Library/Application Support/espanso/match/
```

またはターミナルで:

```bash
open ~/Library/Application\ Support/espanso/match/
```

### Windows で base.yml の場所がわからない

エクスプローラーのアドレスバーに以下を入力してください:

```
%APPDATA%\espanso\match\
```

### アプリが起動しない

- macOS: `システム設定` > `プライバシーとセキュリティ` で許可されているか確認
- ログを確認: `Console.app` を開き「Espanso Manager」で検索

---

## 開発

### 前提条件

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://rustup.rs/) stable
- [Tauri の前提条件](https://v2.tauri.app/start/prerequisites/)

### セットアップ

```bash
git clone https://github.com/sarap422/tauri-espanso-manager.git
cd tauri-espanso-manager
npm install
```

### コマンド

```bash
npm run tauri dev                                # 開発サーバー起動
npm run dev                                      # フロントエンドのみ（UIデバッグ）
npm run test                                     # Vitest テスト実行
cargo test --manifest-path src-tauri/Cargo.toml  # Rust テスト
npm run tauri build                              # インストーラビルド
```

## 技術スタック

| レイヤー | 技術 |
|---------|------|
| デスクトップフレームワーク | Tauri 2.x |
| フロントエンド | React 18 + TypeScript |
| バックエンド | Rust |
| ビルドツール | Vite |

## ライセンス

[MIT](LICENSE)
