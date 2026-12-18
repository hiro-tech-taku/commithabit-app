-- profiles に公開設定カラムを追加
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS profile_visibility text NOT NULL DEFAULT 'private'
  CHECK (profile_visibility IN ('private', 'public'));

-- 公開プロフィールは誰でも読める、非公開は本人のみ
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own_or_public"
  ON public.profiles FOR SELECT
  USING (
    auth.uid() = id
    OR profile_visibility = 'public'
  );

-- 公開ユーザーの habit_logs も閲覧可
DROP POLICY IF EXISTS "habit_logs_select_own" ON public.habit_logs;
CREATE POLICY "habit_logs_select_own_or_public"
  ON public.habit_logs FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = habit_logs.user_id
        AND p.profile_visibility = 'public'
    )
  );
