# CommitHabit タスク

`requirements.md` と `design.md` が未作成のため、以下は既存コードとDBスキーマから確認できた範囲のタスクです。

## 完了

- [x] Supabase Auth のメール・パスワード認証と GitHub OAuth
- [x] パスワード再設定メールと新しいパスワードの設定
- [x] profiles / habits / habit_logs の初期スキーマとRLS
- [x] ログイン必須のダッシュボード
- [x] 習慣の新規登録（カテゴリ・頻度）
- [x] 当日の達成記録の追加・取り消し
- [x] Supabaseクエリの型定義を現行SDKに適合
- [x] ログイン・メール登録の成功／失敗フローの自動テスト
- [x] 習慣の新規登録・達成記録の自動テスト
- [x] 習慣編集・アーカイブ用 Server Actions（所有者確認・論理アーカイブ）
- [x] 習慣編集・アーカイブ処理の自動テスト
- [x] ローカルSupabase基盤構築とAuth・RLS・習慣／達成ログの実DB確認
- [x] リモートSupabaseプロジェクトへのリンク、マイグレーション適用（0001・0002）、DBスキーマLint
- [x] リモートSupabase SDKの読み取り専用疎通確認（profiles SELECT、Auth settings応答）
- [x] サインアップ時のユーザー名正規化・重複時フォールバック
- [x] 公開仕様確定までプロフィール・達成ログを本人のみに制限するRLS

- [x] リモートSupabaseの環境変数をアプリに設定し、実ログイン・登録を確認する
- [x] Vercel連携、環境変数、Supabase Authの本番／Preview URL設定

## 未完了（優先順）

### DB・データアクセス

- [ ] マイグレーション 0003_profile_visibility.sql をリモートSupabaseに適用する
- [ ] 将来の公開プロフィールと達成ログの公開範囲を要件に基づき確定する

### UI・分析（段階3 実装済み・動作確認待ち）

- [x] 習慣の編集画面（`/habits/[id]/edit`）
- [x] 習慣アーカイブ（確認モーダル付き）
- [x] 年間ヒートマップ（`react-calendar-heatmap`）
- [x] 連続達成数の算出（`src/lib/utils/streak.ts`）
- [x] ダッシュボードへのヒートマップ・ストリーク表示統合
- [x] プロフィール公開設定画面（`/settings/profile`）
- [x] profile_visibility カラム追加マイグレーション（0003）

### 段階3 未対応

- [x] 公開プロフィールページ（`/u/[username]`）
- [x] ローカルでの段階3動作確認
- [ ] OGP画像生成
- [ ] 本番（Vercel）での段階3動作確認

### 段階4（Slack統合）

- [x] Slack通知設定画面（`/settings/slack`）
- [x] テスト送信機能
- [ ] 習慣達成時のSlack通知送信

### テスト・仕上げ

- [ ] MVP要件・画面設計の文書化
