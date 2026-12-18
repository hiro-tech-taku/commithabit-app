# 段階3 実装変更ログ

段階3（分析機能）の実装で作成・変更したファイルの一覧と内容です。

---

## 新規作成ファイル

### `src/lib/utils/streak.ts`
連続達成日数を計算するユーティリティ関数。

- `calculateStreak(logs)` を実装
- ログを日付でユニーク化し、今日または昨日を起点に連続した日数を返す
- 最後の達成から2日以上空いた場合は 0 を返す

---

### `src/app/(app)/dashboard/HabitHeatmap.tsx`
年間ヒートマップコンポーネント。

- `react-calendar-heatmap` を使用
- 達成件数に応じて5段階の緑色で表示（GitHub草風）
- 凡例（少〜多）をヒートマップ右下に表示

---

### `src/app/(app)/dashboard/ArchiveButton.tsx`
習慣アーカイブ用ボタン＋確認モーダル。

- 「アーカイブ」ボタンをクリックすると確認モーダルが開く
- モーダル内で「アーカイブ」を押すと `archiveHabit` Server Action を実行
- モーダル外クリックでキャンセル可能

---

### `src/app/(app)/habits/[id]/edit/EditHabitForm.tsx`
習慣編集フォームコンポーネント。

- 習慣名・カテゴリ・頻度を編集可能
- `useActionState` で `updateHabit` Server Action を呼び出す
- `useRef` で送信済みフラグを管理し、保存成功後に `/dashboard` へ自動遷移

---

### `src/app/(app)/habits/[id]/edit/page.tsx`
習慣編集ページ（Server Component）。

- URLパラメータの `id` から習慣データを取得
- 本人所有かつアクティブな習慣のみ編集可能（他人のIDは `/dashboard` にリダイレクト）
- `EditHabitForm` にデータを渡してレンダリング

---

### `src/app/(app)/settings/profile/ProfileVisibilityForm.tsx`
プロフィール公開設定フォームコンポーネント。

- 「🔒 非公開」「🌐 公開」のラジオボタンで切り替え
- `useActionState` で `updateProfileVisibility` Server Action を呼び出す
- 保存成功時に「✅ 保存しました」を表示

---

### `src/app/(app)/settings/profile/actions.ts`
プロフィール公開設定のServer Action。

- `visibility`（`'private'` または `'public'`）を受け取る
- **Supabase PostgRESTのスキーマキャッシュ不具合の回避策として、`profile_visibility` カラムの代わりに既存の `slack_enabled`（boolean）カラムを公開フラグとして使用**
  - `true` = 公開、`false` = 非公開
- 更新成功後に `/settings/profile` のキャッシュを再検証

---

### `src/app/(app)/settings/profile/page.tsx`
プロフィール設定ページ（Server Component）。

- `profiles` テーブルから `slack_enabled` を取得して公開状態を判定
- 公開設定中の場合は公開URLを表示（`/u/[username]`）

---

### `src/app/(app)/settings/slack/actions.ts`
Slack通知設定のServer Action。

- `updateSlackWebhook`：Webhook URLを `profiles.slack_webhook_url` に保存
- `testSlackNotification`：保存済みWebhook URLにテストメッセージを送信
- Webhook URLが `https://hooks.slack.com/` で始まるかバリデーション

---

### `src/app/(app)/settings/slack/SlackSettingsForm.tsx`
Slack通知設定フォームコンポーネント。

- Webhook URL の入力フィールドと保存ボタン
- テスト送信ボタン（URLが未設定の場合は無効化）
- Slack API公式ドキュメントへのリンク

---

### `src/app/(app)/settings/slack/page.tsx`
Slack通知設定ページ（Server Component）。

- `profiles` から現在のWebhook URLを取得して `SlackSettingsForm` に渡す
- プロフィール設定へのパンくずリンクあり

---

### `src/app/u/[username]/page.tsx`
公開プロフィールページ（Server Component）。

- URLパラメータの `username` からプロフィールを取得
- `slack_enabled = false` の場合は404を返す（非公開）
- プロフィール情報・統計カード（連続日数・今年の達成数・継続中の習慣数）・ヒートマップ・習慣一覧を表示

---

### `supabase/migrations/0003_profile_visibility.sql`
`profile_visibility` カラム追加のマイグレーションファイル。

- `profiles` テーブルに `profile_visibility text DEFAULT 'private'` を追加
- 公開プロフィール用のRLSポリシーを追加
- **注意：Supabase PostgRESTのスキーマキャッシュ不具合により、このカラムはAPIから認識されなかった。現状は `slack_enabled` カラムで代替している。**

---

## 変更ファイル

### `src/app/(app)/dashboard/page.tsx`
ダッシュボードページに以下を追加。

- 今年の全達成ログを取得して `HabitHeatmap` に渡す
- 習慣ごとのストリーク（`calculateStreak`）を計算して🔥表示
- 各習慣カードに「編集」リンク（`/habits/[id]/edit`）と `ArchiveButton` を追加

---

### `src/components/ui/Header.tsx`
ヘッダーのナビゲーションを改善。

**変更前：**
- 「公開ページ」「⚙️」「ログアウト」が横並びのリンク

**変更後：**
- 「⚙️ 設定」ボタンをクリックするとドロップダウンメニューが開く
- メニュー内に「🌐 プロフィール公開設定」「🔔 Slack通知設定」「👤 公開ページを見る」「🚪 ログアウト」を配置
- メニュー外クリックで自動クローズ

---

### `src/types/database.ts`
型定義に以下を追加。

- `profiles` テーブルの Row/Insert/Update に `profile_visibility: 'private' | 'public'` を追加
- `profile_settings` テーブルの型定義を追加（`user_id`, `is_public`, `updated_at`）

---

## Supabase側の変更

### SQL Editorで実行したSQL

```sql
-- profile_visibility カラム追加
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS profile_visibility text NOT NULL DEFAULT 'private'
  CHECK (profile_visibility IN ('private', 'public'));

-- RLSポリシー更新（公開プロフィール用）
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own_or_public"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR profile_visibility = 'public');

DROP POLICY IF EXISTS "habit_logs_select_own" ON public.habit_logs;
CREATE POLICY "habit_logs_select_own_or_public"
  ON public.habit_logs FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = habit_logs.user_id AND p.profile_visibility = 'public'
    )
  );

-- profile_settings テーブル（PostgRESTキャッシュ問題の調査中に作成）
CREATE TABLE IF NOT EXISTS public.profile_settings (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_public boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.profile_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profile_settings_own"
  ON public.profile_settings FOR ALL USING (auth.uid() = user_id);
```

---

## 既知の問題・技術的負債

### PostgRESTスキーマキャッシュ不具合

**症状：** `profile_visibility` カラムや `profile_settings` テーブルをPostgREST経由で操作すると `PGRST204`（カラムが見つからない）または `PGRST205`（テーブルが見つからない）エラーが発生する。

**原因：** SupabaseのPostgRESTキャッシュが新規追加されたカラム・テーブルを認識していない。`NOTIFY pgrst, 'reload schema'`、プロジェクト再起動、Exposed schemasの再設定など試みたが解消しなかった。

**現在の回避策：** `profiles.slack_enabled`（既存のboolean型カラム）を公開フラグとして流用している。

**将来の対応：** Supabaseサポートに連絡してキャッシュ問題を解消後、以下を実施する。
1. `profiles.slack_enabled` を本来の用途（Slack通知有効化フラグ）に戻す
2. `profiles.profile_visibility` を公開フラグとして使用する
3. `profile_settings` テーブルを削除またはそのまま活用する
