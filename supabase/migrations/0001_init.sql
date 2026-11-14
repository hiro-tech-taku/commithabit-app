-- =============================================
-- CommitHabit DBマイグレーション
-- =============================================

-- ---- profiles ----
CREATE TABLE IF NOT EXISTS public.profiles (
  id               uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username         text        NOT NULL UNIQUE,
  display_name     text,
  bio              text,
  avatar_url       text,
  slack_webhook_url text,
  slack_notify_time text        DEFAULT '20:00',
  slack_enabled    boolean     NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- usernameは英数字・アンダースコア・ハイフンのみ許可
ALTER TABLE public.profiles
  ADD CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9_-]{3,30}$');

-- ---- habits ----
CREATE TABLE IF NOT EXISTS public.habits (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  category    text        NOT NULL DEFAULT 'other'
                          CHECK (category IN ('coding','reading','exercise','other')),
  frequency   text        NOT NULL DEFAULT 'daily'
                          CHECK (frequency IN ('daily','weekdays','3per_week')),
  memo        text,
  is_active   boolean     NOT NULL DEFAULT true,
  sort_order  integer     NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;

-- ---- habit_logs ----
CREATE TABLE IF NOT EXISTS public.habit_logs (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id     uuid        NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id      uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  logged_date  date        NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (habit_id, logged_date)  -- 1日1回のみ記録可能
);

ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;

-- ---- インデックス ----
CREATE INDEX IF NOT EXISTS idx_habits_user_id
  ON public.habits(user_id)
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_habit_logs_habit_id_date
  ON public.habit_logs(habit_id, logged_date DESC);

CREATE INDEX IF NOT EXISTS idx_habit_logs_user_id_date
  ON public.habit_logs(user_id, logged_date DESC);

-- =============================================
-- RLS ポリシー
-- =============================================

-- profiles: 自分のレコードのみ更新可、全員が参照可（公開プロフィール用）
CREATE POLICY "profiles_select_all"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_delete_own"
  ON public.profiles FOR DELETE USING (auth.uid() = id);

-- habits: 自分の習慣のみ操作可
CREATE POLICY "habits_all_own"
  ON public.habits FOR ALL USING (auth.uid() = user_id);

-- habit_logs: 書き込みは自分のみ、読み取りは全員（公開プロフィール用）
CREATE POLICY "habit_logs_select_all"
  ON public.habit_logs FOR SELECT USING (true);

CREATE POLICY "habit_logs_insert_own"
  ON public.habit_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "habit_logs_delete_own"
  ON public.habit_logs FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- トリガー: サインアップ時にprofilesを自動作成
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    new.id,
    -- GitHubのuser_nameがあればそれを使い、なければemailのローカル部を使う
    COALESCE(
      new.raw_user_meta_data->>'user_name',
      SPLIT_PART(new.email, '@', 1)
    ),
    COALESCE(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      SPLIT_PART(new.email, '@', 1)
    )
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- トリガー: updated_at 自動更新
-- =============================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER habits_updated_at
  BEFORE UPDATE ON public.habits
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
