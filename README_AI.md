# CommitHabit — AI向けプロジェクト概要

## 概要

エンジニアがコーディング、読書、運動などの習慣を記録する Next.js アプリです。データアクセスと認証には Supabase を使用します。

正式な `requirements.md` と `design.md` は未作成です。この概要と `tasks.md` は既存コードから確認できた状態をまとめており、未決定の要件を確定事項として扱わないでください。

## 技術スタック

- Next.js 16 App Router / React 19 / TypeScript strict
- Tailwind CSS 4
- Supabase Auth / PostgreSQL / `@supabase/ssr`
- Zod 4

## 主要な場所

- `src/app/(auth)/`: ログイン・登録
- `src/app/(app)/`: 認証が必要な画面
- `src/app/(app)/dashboard/`: 習慣一覧と当日の達成記録
- `src/app/(app)/habits/`: 習慣登録とデータ更新アクション
- `src/lib/supabase/`: ブラウザー用・サーバー用クライアント
- `src/types/database.ts`: Supabase DB型
- `supabase/migrations/`: DBスキーマ、RLS、トリガー
- `tasks.md`: 確認済みの完了・未完了タスク

## 実装上の注意

- サーバーの変更処理は Server Actions を使い、各アクションで認証・入力検証・所有者確認を行う。
- DBアクセスは型付き Supabase クライアント経由にする。`any` は使わない。
- DB変更時はマイグレーションと `src/types/database.ts` を同期する。
- DB/API/UIの仕様が不明な場合は、既存コードだけから仕様を断定しない。

## 現在の状態

- メール・パスワード認証、GitHub OAuth、パスワード再設定、認証コールバックとルート保護が存在します。
- 習慣の新規登録、当日の達成記録、習慣編集・アーカイブのサーバー処理を実装しています。アーカイブは `is_active` を false にする論理アーカイブで、達成ログは保持します。
- サインアップ時のユーザー名は形式を正規化し、重複時は一意な接尾辞で補います。公開仕様が未確定のため、プロフィールと達成ログの読み取りは本人のみに制限しています。
- ログイン・メール登録・習慣登録・達成記録・習慣編集・アーカイブを、Supabaseをモックして自動テストしています（計17ケース）。ローカルSupabaseでもAuth、プロフィール作成トリガー、RLS下の習慣・達成ログ操作を確認済みです。
- リモートSupabaseプロジェクトをリンクし、`0001`・`0002`を適用済みです。リモートのマイグレーション履歴とDBスキーマLintを確認しました。SDKで匿名のprofiles SELECTとAuth settingsの読み取り専用疎通も確認済みです。
- 習慣編集・アーカイブ画面、過去ログ、ヒートマップ、プロフィール公開、Slack通知は未実装です。

## コマンド

- `npm run dev`: 開発サーバー
- `npm run lint`: ESLint
- `npm test`: Vitestによる自動テスト
- `npx tsc --noEmit`: 型チェック
- `npm run build`: 本番ビルド

## ローカル基盤

1. Docker Desktopを起動します。
2. `npx --yes supabase@latest start` でローカルSupabaseを起動し、`supabase/migrations/` のマイグレーションを適用します。
3. ローカルAPI URLとanon keyを `.env.development.local` に `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` として設定します。このファイルはGit管理対象外です。service role keyはアプリに設定しないでください。
4. `npm run dev` で起動します。Supabase Studioは `http://127.0.0.1:54323` です。
5. `npx --yes supabase@latest stop` でローカル基盤を停止します。

`supabase status -o env` はservice role keyなどの秘密値も表示するため、出力を共有・コミットしないでください。

リモートDBへのマイグレーション適用と読み取り専用SDK疎通確認は完了しています。Next.jsもリモート接続用の一時プロセス環境変数で起動し、`/register` がHTTP 200を返すことを確認しました。テストユーザーはまだ作成していません。`.env.development.local` はローカルSupabaseのままです。実ログイン・登録確認、およびVercel連携・Auth URL設定は未実施です。ローカル開発用のSupabase環境変数を、意図なくリモート値で上書きしないでください。
