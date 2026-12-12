# CLAUDE.md

## 応答ルール
- 返答は必ず日本語で、簡潔に行うこと。

## デプロイ
- Vercel にデプロイできる構成を維持すること。
- 静的サイトとして構成し、公開するページはプロジェクトルートの `index.html` をエントリーポイントにする（必要に応じて `public/` 等に整理）。
- ビルド工程が必要になった場合は `package.json` の `build` スクリプトと出力ディレクトリを Vercel の設定（`vercel.json` またはダッシュボード）と一致させること。
- アセットは相対パスで参照し、ローカルの絶対パス（`C:\...`）を使わないこと。
- `.docx` などの資料ファイルはデプロイ対象に含めない（`.vercelignore` で除外）。
- サイト全体は `middleware.js`（Vercel Routing Middleware）でパスワード保護している。パスワードは Vercel の環境変数 `SITE_PASSWORD` に設定し、コードやリポジトリには書かない。

## プロジェクト概要
- `index.html` / `css/gnav.css` / `js/gnav.js` / `img/`: 要領書（UI-NAV-001）準拠のメガメニュー本体
- `css/todo.css` / `js/todo.js`: ToDoリスト（登録・更新・削除。データはブラウザの localStorage に保存）
- `megamenu_sample.html`: 要領書付録の1ファイル版サンプル（参照用）
- `メガメニューUI作成要領書.docx`: UI作成の要領書（仕様の参照元）
