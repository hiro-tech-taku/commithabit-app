# CommitHabit

**エンジニアの習慣を草で可視化するWebアプリ**

毎日の習慣をGitHubのコントリビューショングラフ（草）のように記録し、連続達成日数の可視化・Slack通知・公開URLでのシェアをサポートします。

---

## アプリ概要と使い方

### 主な機能

| 機能 | 説明 |
|------|------|
| 習慣登録 | カテゴリ（コーディング・読書・運動・その他）と頻度（毎日・平日のみ・週3回）を設定して習慣を作成 |
| 達成記録 | ダッシュボードから当日の習慣をワンクリックで達成／取り消し |
| 年間ヒートマップ | 達成した日が緑に染まるGitHub風グラフをダッシュボードと公開ページで表示 |
| 連続達成数 | 習慣ごとに現在の連続達成日数（ストリーク）を自動計算して表示 |
| 習慣編集・アーカイブ | 習慣名・カテゴリ・頻度の編集、および論理削除（アーカイブ）が可能 |
| Slack通知 | 習慣を達成するとIncoming WebhookでSlackに通知。テスト送信も可能 |
| 公開プロフィール | プロフィールを公開設定にすると `/u/{username}` のURLで草をシェア可能 |
| 認証 | メール・パスワード認証とGitHub OAuthに対応。パスワード再設定機能あり |

### 使い方の流れ

```
1. /register でアカウント登録（またはGitHubでOAuth）
2. /habits/new で習慣を追加
3. /dashboard で毎日の習慣を達成記録
4. /settings/slack でSlack Webhook URLを設定して通知を有効化
5. /settings/profile でプロフィールを公開に変更
6. /u/{username} のURLをSNSでシェア
```

---

## 技術スタック

| 分類 | 採用技術 | バージョン |
|------|---------|-----------|
| フレームワーク | Next.js (App Router) | 16.4.6 |
| 言語 | TypeScript | ^5 |
| UIスタイリング | Tailwind CSS | 4.3.3 |
| フォーム | React Hook Form + Zod | ^7 / ^4 |
| ヒートマップ | react-calendar-heatmap | ^1.10.0 |
| 日付処理 | date-fns | ^4.4.0 |
| OGP画像 | @vercel/og | ^1.0.3 |
| テスト | Vitest + Testing Library | ^4 / ^16 |
| DB・認証 | Supabase (PostgreSQL + Supabase Auth) | ^2 |
| ホスティング | Vercel | — |

---

## フォルダ構成とインフラ対応マップ

```
commithabit-app/
├── src/
│   ├── app/                        # Next.js App Router（Vercelにデプロイ）
│   │   ├── layout.tsx              # ルートレイアウト（フォント・OGP設定）
│   │   ├── page.tsx                # ランディングページ（/）
│   │   ├── globals.css             # グローバルスタイル
│   │   ├── (app)/                  # 認証必須ルートグループ
│   │   │   ├── layout.tsx          # 認証チェック・ヘッダー挿入
│   │   │   ├── dashboard/          # ダッシュボード（/dashboard）
│   │   │   │   ├── page.tsx
│   │   │   │   ├── HabitHeatmap.tsx
│   │   │   │   ├── ToggleHabitButton.tsx
│   │   │   │   └── ArchiveButton.tsx
│   │   │   ├── habits/             # 習慣管理
│   │   │   │   ├── actions.ts      # Server Actions（作成・更新・アーカイブ・達成記録）
│   │   │   │   ├── actions.test.ts # 習慣操作の自動テスト
│   │   │   │   ├── new/            # 習慣新規登録（/habits/new）
│   │   │   │   └── [id]/edit/      # 習慣編集（/habits/{id}/edit）
│   │   │   └── settings/
│   │   │       ├── profile/        # プロフィール公開設定（/settings/profile）
│   │   │       └── slack/          # Slack通知設定（/settings/slack）
│   │   ├── (auth)/                 # 未認証ルートグループ
│   │   │   ├── layout.tsx
│   │   │   ├── auth-flows.test.tsx # 認証フローの自動テスト
│   │   │   ├── login/              # ログイン（/login）
│   │   │   ├── register/           # 新規登録（/register）
│   │   │   ├── forgot-password/    # パスワード再設定メール送信（/forgot-password）
│   │   │   └── update-password/    # 新パスワード設定（/update-password）
│   │   ├── api/
│   │   │   └── auth/callback/      # OAuth・メール認証コールバック（/api/auth/callback）
│   │   │       └── route.ts
│   │   └── u/[username]/           # 公開プロフィール（/u/{username}）
│   │       └── page.tsx
│   ├── components/
│   │   └── ui/
│   │       └── Header.tsx          # 共通ヘッダー（ナビゲーション・ログアウト）
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts           # ブラウザ用Supabaseクライアント
│   │   │   └── server.ts           # サーバー用Supabaseクライアント（Cookie対応）
│   │   ├── slack/
│   │   │   └── notify.ts           # Slack Webhook送信ロジック
│   │   └── utils/
│   │       └── streak.ts           # 連続達成日数の計算ロジック
│   ├── types/
│   │   └── database.ts             # Supabaseテーブルの型定義
│   └── proxy.ts                    # Next.js Middleware（認証ガード・リダイレクト）
├── supabase/                       # Supabase設定（ローカル開発・マイグレーション）
│   ├── config.toml                 # Supabaseローカル設定
│   └── migrations/
│       ├── 0001_init.sql           # 初期スキーマ（テーブル・RLS・トリガー）
│       ├── 0002_private_reads_and_safe_usernames.sql  # 非公開RLS・ユーザー名正規化
│       └── 0003_profile_visibility.sql               # 公開設定カラム追加
├── public/                         # 静的アセット（Vercelから配信）
├── next.config.ts                  # Next.js設定（Turbopack・CSS）
├── package.json
├── tsconfig.json
└── vitest.config.mts               # Vitestテスト設定
```

---

## Vercel / Supabase 使用ファイル対応表

### Vercel（フロントエンド・サーバーサイド）

Vercelにデプロイされ、Next.jsのビルド・実行を担うファイルです。

| パス | 役割 |
|------|------|
| `src/app/**/*.tsx` / `*.ts` | 全ページ・Server Actions・API Routeのコード |
| `src/proxy.ts` | Middleware（認証ガード） |
| `src/components/**` | UIコンポーネント |
| `src/lib/slack/notify.ts` | Slack通知（Vercelのサーバーサイドで実行） |
| `src/lib/utils/streak.ts` | ストリーク計算ユーティリティ |
| `src/types/database.ts` | 型定義（ビルド時のみ使用） |
| `public/` | 静的SVGアセット |
| `next.config.ts` | ビルド設定 |
| `.env.local` / `.env.development.local` | 環境変数（Vercelの環境変数として設定） |

### Supabase（データベース・認証）

Supabaseが管理・実行するファイルです。

| パス | 役割 |
|------|------|
| `supabase/migrations/0001_init.sql` | テーブル（profiles・habits・habit_logs）・RLS・トリガーの初期定義 |
| `supabase/migrations/0002_private_reads_and_safe_usernames.sql` | 読み取りRLSを非公開に変更・ユーザー名重複時フォールバック |
| `supabase/migrations/0003_profile_visibility.sql` | プロフィール公開設定カラム追加・RLS更新 |
| `supabase/config.toml` | ローカルSupabase設定（ポート・Auth設定など） |

### 両方から参照（接続ブリッジ）

| パス | 役割 |
|------|------|
| `src/lib/supabase/client.ts` | ブラウザからSupabaseに接続（`NEXT_PUBLIC_SUPABASE_*` 環境変数を使用） |
| `src/lib/supabase/server.ts` | Vercelサーバーサイド（Server Actions・Route Handler）からSupabaseに接続 |
| `src/app/api/auth/callback/route.ts` | SupabaseのOAuth・メールリンクを受け取りVercelでセッション確立 |

---

## APIルート・Server Actions マッピング

| ファイルパス | エンドポイント / アクション名 | 処理内容 |
|-------------|---------------------------|---------|
| `src/app/api/auth/callback/route.ts` | `GET /api/auth/callback` | OAuthコードをSupabaseセッションに交換し `/dashboard` にリダイレクト |
| `src/app/(app)/habits/actions.ts` | `createHabit()` | Zodバリデーション後、`habits`テーブルにINSERT |
| `src/app/(app)/habits/actions.ts` | `updateHabit()` | 所有者確認付きで`habits`テーブルをUPDATE |
| `src/app/(app)/habits/actions.ts` | `archiveHabit()` | `is_active = false` にUPDATE（論理削除） |
| `src/app/(app)/habits/actions.ts` | `toggleHabitLog()` | 達成済みなら`habit_logs`からDELETE、未達成ならINSERT。達成時はSlack通知 |
| `src/app/(app)/settings/slack/actions.ts` | `updateSlackWebhook()` | `profiles.slack_webhook_url` を更新 |
| `src/app/(app)/settings/slack/actions.ts` | `testSlackNotification()` | 保存済みWebhook URLにテストメッセージを送信 |
| `src/app/(app)/settings/profile/actions.ts` | `updateProfileVisibility()` | `profiles.slack_enabled` を公開フラグとして更新（`true`=公開） |

---

## 各ファイル処理要約

### `src/app/`

| ファイル | 処理内容 |
|---------|---------|
| `layout.tsx` | ページタイトル・OGP・フォント（Geist）の設定。全ページ共通のHTMLルート |
| `page.tsx` | ランディングページ。ヒートマッププレビュー・特徴紹介・CTA表示 |
| `globals.css` | Tailwind CSSのベーススタイル |

### `src/app/(app)/` — 認証済みユーザー向け

| ファイル | 処理内容 |
|---------|---------|
| `layout.tsx` | Supabase Auth でセッション確認。未認証は `/login` にリダイレクト。ヘッダーと `<main>` を組み立てる |
| `dashboard/page.tsx` | 習慣一覧・今日の達成状況・ストリーク・年間ヒートマップをServer Componentとして描画 |
| `dashboard/HabitHeatmap.tsx` | `react-calendar-heatmap` を用いた年間ヒートマップのClient Component。達成数に応じて4段階の緑色で着色 |
| `dashboard/ToggleHabitButton.tsx` | 習慣の達成／取り消しボタン。`toggleHabitLog` Server Actionを呼び出す |
| `dashboard/ArchiveButton.tsx` | 習慣のアーカイブボタン。確認モーダル付きで `archiveHabit` を呼び出す |
| `habits/actions.ts` | 習慣操作のServer Actions（作成・更新・アーカイブ・達成ログ切り替え）。Zod + 所有者RLSで保護 |
| `habits/actions.test.ts` | 習慣操作の自動テスト（Vitest） |
| `habits/new/page.tsx` | 習慣新規登録ページ |
| `habits/new/NewHabitForm.tsx` | React Hook Form + Zod による新規習慣入力フォーム |
| `habits/[id]/edit/page.tsx` | 習慣編集ページ（既存データをプリフィル） |
| `habits/[id]/edit/EditHabitForm.tsx` | 習慣編集フォーム。`updateHabit` Server Actionに送信 |
| `settings/profile/page.tsx` | プロフィール公開設定ページ |
| `settings/profile/ProfileVisibilityForm.tsx` | 公開・非公開の切り替えフォーム |
| `settings/profile/actions.ts` | `updateProfileVisibility()` — `profiles.slack_enabled` を公開フラグとして更新 |
| `settings/slack/page.tsx` | Slack通知設定ページ |
| `settings/slack/SlackSettingsForm.tsx` | Webhook URL入力フォームとテスト送信ボタン |
| `settings/slack/actions.ts` | `updateSlackWebhook()` / `testSlackNotification()` |

### `src/app/(auth)/` — 未認証ユーザー向け

| ファイル | 処理内容 |
|---------|---------|
| `layout.tsx` | ページタイトルを「CommitHabit — ログイン」に設定 |
| `login/page.tsx` | ログインページ |
| `login/LoginForm.tsx` | メール・パスワード入力フォーム。Supabase Auth の `signInWithPassword` を呼び出す |
| `register/page.tsx` | 新規登録ページ。メール・パスワード登録とGitHub OAuthを提供 |
| `forgot-password/page.tsx` | パスワード再設定メール送信ページ |
| `update-password/page.tsx` | 新しいパスワードの設定ページ（メールリンクからアクセス） |
| `auth-flows.test.tsx` | ログイン・登録フローの自動テスト（Vitest） |

### `src/app/api/` と `src/app/u/`

| ファイル | 処理内容 |
|---------|---------|
| `api/auth/callback/route.ts` | OAuth・メールリンク認証のコールバック。認証コードをセッションに交換し指定URLへリダイレクト |
| `u/[username]/page.tsx` | 公開プロフィールページ。`slack_enabled = true` のユーザーのみ表示。ヒートマップ・ストリーク・習慣一覧を描画 |

### `src/components/`, `src/lib/`, `src/types/`

| ファイル | 処理内容 |
|---------|---------|
| `components/ui/Header.tsx` | スティッキーヘッダー。ログイン状態に応じてナビ・設定ドロップダウン・ログアウトボタンを切り替え |
| `lib/supabase/client.ts` | `createBrowserClient` を返すファクトリ関数。Client Component用 |
| `lib/supabase/server.ts` | `createServerClient` を返すファクトリ関数。Cookie読み書き対応でServer Component・Server Actions用 |
| `lib/slack/notify.ts` | `notifyHabitCompletion()` — `profiles.slack_webhook_url` を参照してSlack Incoming Webhookに日本語メッセージを送信。失敗はサイレント無視 |
| `lib/utils/streak.ts` | `calculateStreak()` — 達成ログから連続達成日数を計算。今日または昨日を起点に遡る |
| `types/database.ts` | `profiles` / `habits` / `habit_logs` / `profile_settings` テーブルの型定義。`@supabase/supabase-js` のジェネリクスで型安全なクエリを実現 |

### `src/proxy.ts`

| ファイル | 処理内容 |
|---------|---------|
| `proxy.ts` | Next.js Middleware。`/dashboard`, `/habits`, `/settings` 等の保護パスへの未認証アクセスを `/login` にリダイレクト。認証済みユーザーの `/login`, `/register` アクセスを `/dashboard` にリダイレクト |

### `supabase/migrations/`

| ファイル | 処理内容 |
|---------|---------|
| `0001_init.sql` | `profiles` / `habits` / `habit_logs` テーブル作成。RLSポリシー設定。サインアップ時プロフィール自動作成トリガー・`updated_at` 自動更新トリガーを定義 |
| `0002_private_reads_and_safe_usernames.sql` | プロフィール・達成ログの読み取りを本人のみに制限するRLSに変更。ユーザー名の重複時に連番サフィックスを付けるフォールバックをトリガー関数に追加 |
| `0003_profile_visibility.sql` | `profiles.profile_visibility` カラムを追加。`'public'` のプロフィールとその習慣ログを他ユーザーが参照できるRLSポリシーに更新 |

---

## 環境変数

`.env.local` に以下を設定してください。

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-id>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

Vercelへのデプロイ時は、Vercelのプロジェクト設定→Environment Variablesに同じキーで設定します。

---

## ローカル開発

```bash
# 依存インストール
npm install

# Supabaseローカル起動
npx supabase start

# 開発サーバー起動
npm run dev

# テスト実行
npm test
```

---

## 未実装項目

- [ ] `0003_profile_visibility.sql` のリモートSupabaseへの適用
- [ ] OGP画像生成（`@vercel/og` を使用予定）
- [ ] 本番環境での段階3（公開プロフィール）動作確認
- [ ] MVP要件・画面設計の文書化（`requirements.md` / `design.md`）
