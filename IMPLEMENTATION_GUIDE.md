# CommitHabit 実装ガイド（初学者向け）

このドキュメントは、各実装段階を初学者でも進められるように詳しく説明します。

---

## 🎯 全体のマイルストーン

| 段階 | 期間 | 目的 |
|------|------|------|
| 1️⃣ 環境構築 | 1-2日 | リモートSupabaseでの実ログイン確認＋Vercelデプロイ準備 |
| 2️⃣ UI実装 | 3-5日 | 習慣編集・アーカイブ・達成ログ表示機能 |
| 3️⃣ 分析機能 | 5-7日 | ヒートマップ・連続達成数・プロフィール |
| 4️⃣ Slack統合 | 3-4日 | 通知管理UI＆自動通知送信 |

**合計：16-23日** で MVP 完成

---

# 🔧 段階1️⃣：環境構築（1-2日）

## 目標
- ✅ リモートSupabaseでテストユーザーでログイン
- ✅ Vercel（本番環境）にアプリをデプロイ
- ✅ 本番環境で環境変数が正しく読み込まれることを確認

---

## 1-1. Supabaseのプロジェクト確認

### 現在の状態
- ✅ リモートSupabaseプロジェクトは既にリンク済み
- ✅ マイグレーション（0001・0002）は適用済み
- ❓ テストユーザーはまだ作成していない

### やることリスト

**ステップA：Supabase管理画面にアクセス**

1. https://app.supabase.com にログイン
2. 自分のプロジェクトを選択
3. 左メニュー → `Authentication` → `Users` をクリック
4. 画面上部の **Create a new user** ボタンをクリック

**ステップB：テストユーザーを作成**

| 項目 | 入力値 |
|------|--------|
| **Email** | `test@example.com` |
| **Password** | `TestPassword123!` |
| **Auto Confirm user** | ✅ チェック（すぐにログイン可能にする） |

5. **Create user** をクリック
6. ユーザーが作成されたことを確認

**ステップC：Supabase API Keys を確認**

1. 左メニュー → `Settings` → `API` をクリック
2. **Project URL** をコピー（`https://your-project-ref.supabase.co` のような形）
3. **Anon public** キーをコピー（`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` のような長い文字列）

---

## 1-2. ローカル環境で環境変数を設定

### やることリスト

**ステップA：`.env.local` ファイルを開く**

```
commithabit-app/.env.local
```

**ステップB：リモート値に更新**

現在のファイル：
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

↓

変更後（Supabaseから取得した値に置き換え）：
```env
# 例：
NEXT_PUBLIC_SUPABASE_URL=https://abc123def.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJhbm9uIn0.xxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJzZXJ2aWNlX3JvbGUifQ.xxxxx
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**⚠️ 重要な注意**
- 変更後はNext.jsサーバーを**必ず再起動**してください
- 古い`.env.development.local`（ローカルSupabase用）はそのまま保持OK
- `.env.local`は親`.gitignore`で管理対象外です

---

## 1-3. ローカルでテストログインを実行

### やることリスト

**ステップA：開発サーバーを起動**

ターミナルで：
```bash
npm run dev
```

出力が以下のようになればOK：
```
  ▲ Next.js 16.4.6
  - Local:        http://localhost:3000
  - Environments: .env.local
```

**ステップB：ブラウザでアプリを開く**

1. `http://localhost:3000` を開く
2. 画面にリダイレクトされてログインページが表示される
3. 左下 **Register** をクリック

**ステップC：テストユーザーでログイン**

1. ログインページで以下を入力：
   - Email: `test@example.com`
   - Password: `TestPassword123!`
2. **Login** ボタンをクリック

**成功の目印**
- ✅ ダッシュボードにリダイレクトされる
- ✅ 習慣がない場合は「No habits yet」と表示
- ✅ ユーザーアイコンに `test@example.com` が表示される

**失敗時のトラブルシューティング**

| 問題 | 原因 | 対処 |
|------|------|------|
| "Invalid credentials" | Supabaseユーザーが作成されていない | Supabase管理画面で確認・作成 |
| ".env.local が読み込まれない" | サーバーが再起動していない | ターミナルで Ctrl+C → `npm run dev` |
| "CORS エラー" | Supabase Project URL が間違い | `.env.local` の URL を確認 |

---

## 1-4. Vercelにデプロイ

### 前提条件
- ✅ GitHubアカウントがある
- ✅ このプロジェクトがGitHubにpushされている

### やることリスト

**ステップA：Vercelにサインアップ（未登録の場合）**

1. https://vercel.com にアクセス
2. **Sign Up** をクリック
3. GitHub を選んでログイン

**ステップB：Vercelでプロジェクトをデプロイ**

1. Vercelダッシュボード → **Add New** → **Project**
2. `commithabit-app` リポジトリを探す
3. **Import** をクリック

**ステップC：環境変数を設定**

Vercelの設定画面で、以下の環境変数を追加：

| キー | 値（リモートSupabaseから） |
|------|---------------------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://abc123def.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| `NEXT_PUBLIC_APP_URL` | `https://your-vercel-url.vercel.app` |

**ステップD：デプロイ実行**

1. **Deploy** ボタンをクリック
2. デプロイ完了まで待つ（約2-5分）
3. 完了画面で **Visit** をクリック

**成功の目印**
- ✅ Vercelの本番URL（例：`https://commithabit-app.vercel.app`）でアプリが表示される
- ✅ ログイン画面が表示される
- ✅ `test@example.com` / `TestPassword123!` でログイン可能

---

## 1-5. Supabase AuthのCallback URLを設定

### なぜ必要か？
GitHub OAuthログインが本番環境で正常に機能するために、Supabaseに「どのURLからのコールバックを許可するか」を教える必要があります。

### やることリスト

**ステップA：Supabase管理画面で設定**

1. Supabase管理画面 → **Authentication** → **Providers**
2. **GitHub** をクリック
3. **Redirect URLs** セクションを下にスクロール

**ステップB：Callback URLを追加**

以下の2つを **Redirect URLs** に追加：

```
http://localhost:3000/auth/callback
https://your-vercel-url.vercel.app/auth/callback
```

例：
```
http://localhost:3000/auth/callback
https://commithabit-app.vercel.app/auth/callback
```

4. **Save** をクリック

---

## 📋 段階1の チェックリスト

- [ ] Supabaseでテストユーザーを作成した
- [ ] `.env.local` にリモートSupabaseの値を設定した
- [ ] ローカルでテストユーザーでログインできた
- [ ] Vercelにデプロイした
- [ ] Vercelの本番URL でログインできた
- [ ] Supabaseに本番URLのCallback URLを設定した

✅ すべてチェックできたら、段階1完了です！

---

---

# 🎨 段階2️⃣：UI実装（3-5日）

## 目標
- ✅ 習慣の編集画面を作成
- ✅ 習慣アーカイブ機能を実装
- ✅ 達成ログを一覧表示

---

## 2-1. 習慣編集フォームの作成

### 現在の状態
- ✅ 習慣新規登録フォーム（`NewHabitForm.tsx`）が存在
- ✅ サーバー側の編集ロジック（`updateHabit`）が完成
- ❌ 編集画面のUIがない

### ファイル構成

```
src/app/(app)/habits/[id]/edit/
├── page.tsx           ← 編集ページ（作成予定）
└── EditHabitForm.tsx  ← 編集フォーム（作成予定）
```

### やることリスト

**ステップA：既存のNewHabitFormを確認**

1. `src/app/(app)/habits/new/NewHabitForm.tsx` を開く
2. 以下の要素を確認：
   - フォーム構造（habit name、category、frequency）
   - Zod validation
   - `useFormState` の使い方

**ステップB：EditHabitForm.tsxを作成**

`src/app/(app)/habits/[id]/edit/EditHabitForm.tsx` を新規作成：

```typescript
'use client';

import { useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { updateHabit } from '../actions';
import { Habit } from '@/types/database';

interface EditHabitFormProps {
  habit: Habit;
}

export function EditHabitForm({ habit }: EditHabitFormProps) {
  const router = useRouter();
  const [state, formAction] = useActionState(updateHabit, { error: null });

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-6">編集: {habit.name}</h1>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="id" value={habit.id} />

        {/* 習慣名 */}
        <div>
          <label className="block text-sm font-medium mb-2">習慣名</label>
          <input
            type="text"
            name="name"
            defaultValue={habit.name}
            required
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>

        {/* カテゴリ */}
        <div>
          <label className="block text-sm font-medium mb-2">カテゴリ</label>
          <select
            name="category"
            defaultValue={habit.category}
            className="w-full px-3 py-2 border rounded-lg"
          >
            <option value="coding">Coding</option>
            <option value="reading">Reading</option>
            <option value="exercise">Exercise</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* 頻度 */}
        <div>
          <label className="block text-sm font-medium mb-2">頻度</label>
          <select
            name="frequency"
            defaultValue={habit.frequency}
            className="w-full px-3 py-2 border rounded-lg"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly (3x/week)</option>
          </select>
        </div>

        {/* エラーメッセージ */}
        {state?.error && (
          <div className="text-red-600 text-sm">{state.error}</div>
        )}

        {/* ボタン */}
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
          >
            保存
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
          >
            キャンセル
          </button>
        </div>
      </form>
    </div>
  );
}
```

**ステップC：編集ページ（page.tsx）を作成**

`src/app/(app)/habits/[id]/edit/page.tsx` を新規作成：

```typescript
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { EditHabitForm } from './EditHabitForm';

export default async function EditHabitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createClient();

  // 認証確認
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  // 習慣を取得
  const { id } = await params;
  const { data: habit, error } = await supabase
    .from('habits')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (error || !habit) {
    redirect('/dashboard');
  }

  return <EditHabitForm habit={habit} />;
}
```

---

## 2-2. ダッシュボードに「編集」ボタンを追加

### やることリスト

**ステップA：ダッシュボード（dashboard/page.tsx）を開く**

**ステップB：各習慣項目に編集・アーカイブボタンを追加**

既存の習慣表示の下に追加：

```typescript
<div className="flex gap-2 mt-2">
  <Link
    href={`/habits/${habit.id}/edit`}
    className="text-blue-600 hover:underline text-sm"
  >
    編集
  </Link>
  <button
    onClick={() => archiveHabit(habit.id)}
    className="text-red-600 hover:underline text-sm"
  >
    アーカイブ
  </button>
</div>
```

---

## 2-3. アーカイブボタンと確認モーダル

### やることリスト

**ステップA：ArchiveConfirmModal.tsx を作成**

```typescript
'use client';

import { useState } from 'react';
import { archiveHabit } from '../(app)/habits/actions';

interface ArchiveConfirmModalProps {
  habitId: string;
  habitName: string;
  onConfirm?: () => void;
}

export function ArchiveConfirmModal({
  habitId,
  habitName,
  onConfirm,
}: ArchiveConfirmModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleArchive = async () => {
    await archiveHabit(habitId);
    setIsOpen(false);
    onConfirm?.();
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="text-red-600 hover:underline text-sm"
      >
        アーカイブ
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg max-w-sm">
        <h2 className="text-lg font-bold mb-4">「{habitName}」をアーカイブしますか？</h2>
        <p className="text-gray-600 mb-6">
          アーカイブすると、この習慣は一覧から非表示になります。達成ログは保持されます。
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setIsOpen(false)}
            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg"
          >
            キャンセル
          </button>
          <button
            onClick={handleArchive}
            className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
          >
            アーカイブ
          </button>
        </div>
      </div>
    </div>
  );
}
```

---

## 2-4. 達成ログ一覧表示

### やることリスト

**ステップA：HabitLogsDisplay.tsx を作成**

```typescript
'use client';

import { format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';
import { HabitLog } from '@/types/database';

interface HabitLogsDisplayProps {
  logs: HabitLog[];
  habitName: string;
}

export function HabitLogsDisplay({ logs, habitName }: HabitLogsDisplayProps) {
  if (logs.length === 0) {
    return <p className="text-gray-500">達成ログがありません</p>;
  }

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">「{habitName}」の達成ログ</h3>
      <ul className="space-y-2">
        {logs.map((log) => (
          <li key={log.id} className="p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="flex justify-between">
              <span className="font-medium">達成日</span>
              <span>
                {format(parseISO(log.logged_date), 'yyyy年MM月dd日（EEE）', {
                  locale: ja,
                })}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

---

## 📋 段階2の チェックリスト

- [ ] EditHabitForm.tsx を作成した
- [ ] 編集ページ（`/habits/[id]/edit/page.tsx`）を作成した
- [ ] ダッシュボードに「編集」ボタンを追加した
- [ ] ArchiveConfirmModal.tsx を作成した
- [ ] ダッシュボードに「アーカイブ」ボタンを追加した
- [ ] HabitLogsDisplay.tsx を作成した
- [ ] ローカルで動作確認した
- [ ] Vercelにpushして本番で確認した

✅ すべてチェックできたら、段階2完了です！

---

---

# 📊 段階3️⃣：分析機能（5-7日）

## 目標
- ✅ ヒートマップを表示（GitHub Contributionsのような）
- ✅ 連続達成日数を計算
- ✅ プロフィール公開設定

---

## 3-1. ヒートマップの実装

### インストール済みパッケージ確認
- ✅ `react-calendar-heatmap` は package.json に既に追加済み

### やることリスト

**ステップA：HabitHeatmap.tsx を作成**

```typescript
'use client';

import { useMemo } from 'react';
import CalendarHeatmap from 'react-calendar-heatmap';
import { format, startOfYear, endOfYear, parseISO } from 'date-fns';
import { HabitLog } from '@/types/database';
import 'react-calendar-heatmap/value.css';

interface HabitHeatmapProps {
  logs: HabitLog[];
  year: number;
}

export function HabitHeatmap({ logs, year }: HabitHeatmapProps) {
  const data = useMemo(() => {
    // ログを日付ごとにカウント
    const countByDate: Record<string, number> = {};

    logs.forEach((log) => {
      const date = format(parseISO(log.logged_date), 'yyyy-MM-dd');
      countByDate[date] = (countByDate[date] || 0) + 1;
    });

    // 形式を変換（react-calendar-heatmap用）
    return Object.entries(countByDate).map(([date, count]) => ({
      date: new Date(date),
      count,
    }));
  }, [logs]);

  return (
    <div className="p-4 bg-white rounded-lg border">
      <h3 className="text-lg font-bold mb-4">{year}年の達成記録</h3>
      <div className="overflow-x-auto">
        <CalendarHeatmap
          startDate={startOfYear(new Date(year, 0, 1))}
          endDate={endOfYear(new Date(year, 0, 1))}
          values={data}
          classForValue={(value) => {
            if (!value) return 'color-empty';
            if (value.count >= 3) return 'color-scale-4';
            if (value.count >= 2) return 'color-scale-3';
            if (value.count >= 1) return 'color-scale-2';
            return 'color-scale-1';
          }}
          tooltipDataAttrs={(value) => ({
            'data-tooltip': value.date
              ? `${format(value.date, 'yyyy-MM-dd')}: ${value.count || 0}回`
              : '記録なし',
          })}
          showWeekdayLabels
        />
      </div>
    </div>
  );
}
```

**ステップB：ダッシュボードにヒートマップを追加**

```typescript
// src/app/(app)/dashboard/page.tsx
import { HabitHeatmap } from './HabitHeatmap';

// ...

export default async function DashboardPage() {
  // 既存のログ取得処理

  return (
    <div>
      {/* 既存の習慣一覧 */}
      
      {/* ヒートマップを追加 */}
      <HabitHeatmap logs={allLogs} year={new Date().getFullYear()} />
    </div>
  );
}
```

---

## 3-2. 連続達成日数の計算

### やることリスト

**ステップA：streak.ts ユーティリティを作成**

```typescript
// src/lib/utils/streak.ts

import { parseISO, differenceInDays } from 'date-fns';
import { HabitLog } from '@/types/database';

/**
 * 連続達成日数を計算
 * @param logs - 達成ログ（日付の古い順）
 * @returns 現在の連続達成日数
 */
export function calculateStreak(logs: HabitLog[]): number {
  if (logs.length === 0) return 0;

  // 日付を昇順でソート
  const sortedLogs = logs
    .sort((a, b) => {
      const dateA = parseISO(a.logged_date);
      const dateB = parseISO(b.logged_date);
      return dateA.getTime() - dateB.getTime();
    });

  let streak = 1;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 最新のログが今日または昨日であることを確認
  const lastLog = sortedLogs[sortedLogs.length - 1];
  const lastLogDate = parseISO(lastLog.logged_date);
  const daysSinceLastLog = differenceInDays(today, lastLogDate);

  if (daysSinceLastLog > 1) {
    return 0; // ストリークが途切れている
  }

  // 逆順でループして連続を数える
  for (let i = sortedLogs.length - 2; i >= 0; i--) {
    const currentLog = sortedLogs[i];
    const nextLog = sortedLogs[i + 1];

    const currentDate = parseISO(currentLog.logged_date);
    const nextDate = parseISO(nextLog.logged_date);
    const daysDifference = differenceInDays(nextDate, currentDate);

    if (daysDifference === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
```

**ステップB：StreakBadge.tsx を作成**

```typescript
'use client';

import { useMemo } from 'react';
import { HabitLog } from '@/types/database';
import { calculateStreak } from '@/lib/utils/streak';

interface StreakBadgeProps {
  logs: HabitLog[];
  habitName: string;
}

export function StreakBadge({ logs, habitName }: StreakBadgeProps) {
  const streak = useMemo(() => calculateStreak(logs), [logs]);

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-600">「{habitName}」</span>
      <div className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-bold">
        🔥 {streak}日連続
      </div>
    </div>
  );
}
```

---

## 3-3. プロフィール公開設定

### 現在の状態
- ❌ プロフィール公開設定画面がない
- ✅ DB側のRLSは実装済み（本人のみ閲覧可能）

### やることリスト

**ステップA：公開設定フォームを作成**

```typescript
// src/app/(app)/settings/profile/ProfileVisibilityForm.tsx
'use client';

import { useActionState } from 'react';
import { updateProfileVisibility } from './actions';
import { Profile } from '@/types/database';

interface ProfileVisibilityFormProps {
  profile: Profile;
}

export function ProfileVisibilityForm({
  profile,
}: ProfileVisibilityFormProps) {
  const [state, formAction] = useActionState(updateProfileVisibility, {
    error: null,
  });

  return (
    <form action={formAction} className="space-y-4 max-w-md">
      <h2 className="text-xl font-bold">プロフィール公開設定</h2>

      <div>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="visibility"
            value="private"
            defaultChecked={profile.profile_visibility === 'private'}
            className="w-4 h-4"
          />
          <span>非公開（本人のみ）</span>
        </label>
        <p className="text-sm text-gray-500 ml-6">プロフィールと達成ログは公開されません</p>
      </div>

      <div>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="visibility"
            value="public"
            defaultChecked={profile.profile_visibility === 'public'}
            className="w-4 h-4"
          />
          <span>公開</span>
        </label>
        <p className="text-sm text-gray-500 ml-6">プロフィールと達成ログが公開されます</p>
      </div>

      {state?.error && (
        <div className="text-red-600 text-sm">{state.error}</div>
      )}

      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
      >
        保存
      </button>
    </form>
  );
}
```

**ステップB：サーバーアクションを作成**

```typescript
// src/app/(app)/settings/profile/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function updateProfileVisibility(
  _prevState: { error: string | null },
  formData: FormData
) {
  const visibility = formData.get('visibility') as string;

  if (!['private', 'public'].includes(visibility)) {
    return { error: '無効な値です' };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const { error } = await supabase
    .from('profiles')
    .update({ profile_visibility: visibility })
    .eq('id', user.id);

  if (error) {
    return { error: '更新に失敗しました' };
  }

  return { error: null };
}
```

---

## 📋 段階3の チェックリスト

- [ ] HabitHeatmap.tsx を作成した
- [ ] ダッシュボードにヒートマップを表示した
- [ ] streak.ts ユーティリティを作成した
- [ ] StreakBadge.tsx を作成した
- [ ] ダッシュボードに連続達成日数を表示した
- [ ] プロフィール公開設定フォームを作成した
- [ ] サーバーアクションを実装した
- [ ] ローカルで動作確認した
- [ ] Vercelにpushして本番で確認した

✅ すべてチェックできたら、段階3完了です！

---

---

# 🔔 段階4️⃣：Slack統合（3-4日）

## 目標
- ✅ Slack Webhook URL の管理UI
- ✅ 習慣達成時に自動通知

---

## 4-1. Slack通知設定画面の作成

### やることリスト

**ステップA：SlackSettingsForm.tsx を作成**

```typescript
// src/app/(app)/settings/slack/SlackSettingsForm.tsx
'use client';

import { useActionState, useState } from 'react';
import { updateSlackWebhook, testSlackNotification } from './actions';

interface SlackSettingsFormProps {
  currentWebhookUrl?: string;
}

export function SlackSettingsForm({ currentWebhookUrl }: SlackSettingsFormProps) {
  const [state, formAction] = useActionState(updateSlackWebhook, {
    error: null,
    success: false,
  });

  const [isTesting, setIsTesting] = useState(false);

  const handleTest = async () => {
    setIsTesting(true);
    try {
      await testSlackNotification();
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <form action={formAction} className="space-y-4 max-w-md">
      <h2 className="text-xl font-bold">Slack通知設定</h2>

      <div>
        <label className="block text-sm font-medium mb-2">
          Webhook URL
        </label>
        <input
          type="password"
          name="webhook_url"
          defaultValue={currentWebhookUrl || ''}
          placeholder="https://hooks.slack.com/services/..."
          className="w-full px-3 py-2 border rounded-lg"
        />
        <p className="text-xs text-gray-500 mt-1">
          Slack APIから取得したWebhook URLを入力してください
        </p>
      </div>

      {state?.error && (
        <div className="text-red-600 text-sm">{state.error}</div>
      )}

      {state?.success && (
        <div className="text-green-600 text-sm">保存しました</div>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
        >
          保存
        </button>
        <button
          type="button"
          onClick={handleTest}
          disabled={isTesting}
          className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
        >
          {isTesting ? 'テスト中...' : 'テスト送信'}
        </button>
      </div>
    </form>
  );
}
```

**ステップB：サーバーアクションを作成**

```typescript
// src/app/(app)/settings/slack/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function updateSlackWebhook(
  _prevState: { error: string | null; success: boolean },
  formData: FormData
) {
  const webhookUrl = formData.get('webhook_url') as string;

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  // Webhook URLをバリデーション
  if (webhookUrl && !webhookUrl.startsWith('https://hooks.slack.com')) {
    return { error: '無効なSlack Webhook URLです', success: false };
  }

  const { error } = await supabase
    .from('profiles')
    .update({ slack_webhook_url: webhookUrl || null })
    .eq('id', user.id);

  if (error) {
    return { error: '更新に失敗しました', success: false };
  }

  return { error: null, success: true };
}

export async function testSlackNotification() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('slack_webhook_url')
    .eq('id', user.id)
    .single();

  if (!profile?.slack_webhook_url) {
    return { error: 'Webhook URLが設定されていません' };
  }

  try {
    await fetch(profile.slack_webhook_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: '📧 CommitHabit テスト通知',
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: '✅ Slack通知設定が正常に動作しています！',
            },
          },
        ],
      }),
    });
  } catch (error) {
    return { error: 'テスト送信に失敗しました' };
  }

  return { success: true };
}
```

---

## 4-2. 習慣達成時に通知を送信

### やることリスト

**ステップA：通知ユーティリティを作成**

```typescript
// src/lib/slack/notify.ts

import { createClient } from '@/lib/supabase/server';

interface NotificationPayload {
  userId: string;
  habitName: string;
  date: string;
}

export async function notifyHabitCompletion({
  userId,
  habitName,
  date,
}: NotificationPayload) {
  const supabase = await createClient();

  // ユーザーのSlack URLを取得
  const { data: profile } = await supabase
    .from('profiles')
    .select('slack_webhook_url')
    .eq('id', userId)
    .single();

  if (!profile?.slack_webhook_url) {
    return; // 通知未設定なので何もしない
  }

  const message = {
    text: `🎉 「${habitName}」を達成しました！`,
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `🎉 *「${habitName}」を達成しました！*\n📅 ${date}`,
        },
      },
    ],
  };

  try {
    await fetch(profile.slack_webhook_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });
  } catch (error) {
    console.error('Slack通知の送信に失敗しました:', error);
  }
}
```

**ステップB：達成記録時に通知を追加**

```typescript
// src/app/(app)/habits/actions.ts に追加

import { notifyHabitCompletion } from '@/lib/slack/notify';

export async function addHabitLog(
  _prevState: { error: string | null },
  formData: FormData
) {
  // 既存のaddHabitLog処理...

  // ログ作成後に通知を送信
  if (habitLog) {
    await notifyHabitCompletion({
      userId: user.id,
      habitName: habit.name,
      date: format(new Date(), 'yyyy年MM月dd日'),
    });
  }

  return { error: null };
}
```

---

## 📋 段階4の チェックリスト

- [ ] SlackSettingsForm.tsx を作成した
- [ ] updateSlackWebhook アクションを実装した
- [ ] testSlackNotification アクションを実装した
- [ ] slack/notify.ts ユーティリティを作成した
- [ ] addHabitLog に通知処理を追加した
- [ ] ローカルでSlack通知が送信されるか確認した
- [ ] Vercelにpushして本番で確認した

✅ すべてチェックできたら、段階4完了です！

---

---

# ✅ 最終確認チェックリスト

すべての段階を完了したら、最終確認を行います。

## 環境・デプロイ
- [ ] ローカル環境でテスト可能
- [ ] Vercel本番環境でテスト可能
- [ ] 環境変数が正しく設定されている

## 機能
- [ ] ログイン・登録が正常に動作
- [ ] 習慣の新規登録・編集・アーカイブが動作
- [ ] 達成ログが表示される
- [ ] ヒートマップが表示される
- [ ] 連続達成日数が計算される
- [ ] Slack通知が送信される

## テスト
- [ ] 自動テストがすべてパスしている
- [ ] ローカルでE2Eテストを実行済み
- [ ] 本番環境でも主要フローが動作

## ドキュメント
- [ ] README_AI.md を更新
- [ ] tasks.md を完了状態に更新

---

# 🎉 完成！

これでCommitHabit MVPの実装が完了します。

次のステップ：
- ユーザーテスト
- 重要なバグ修正
- パフォーマンス最適化
- より詳細なヒートマップ・統計
- Google OAuthの追加
