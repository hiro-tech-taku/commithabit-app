-- Keep profile and activity data private until public visibility is specified.
DROP POLICY IF EXISTS "profiles_select_all" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "habit_logs_select_all" ON public.habit_logs;
DROP POLICY IF EXISTS "habit_logs_select_own" ON public.habit_logs;
CREATE POLICY "habit_logs_select_own"
  ON public.habit_logs FOR SELECT USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  raw_username text;
  username_base text;
  candidate_username text;
  username_suffix text;
  display_name_value text;
  attempts integer := 0;
BEGIN
  raw_username := COALESCE(
    NULLIF(new.raw_user_meta_data->>'user_name', ''),
    NULLIF(split_part(COALESCE(new.email, ''), '@', 1), ''),
    'user'
  );
  username_base := lower(regexp_replace(raw_username, '[^a-zA-Z0-9_-]', '', 'g'));
  username_base := left(btrim(username_base, '_-'), 30);
  IF char_length(username_base) < 3 THEN
    username_base := 'user';
  END IF;

  display_name_value := COALESCE(
    NULLIF(new.raw_user_meta_data->>'full_name', ''),
    NULLIF(new.raw_user_meta_data->>'name', ''),
    NULLIF(split_part(COALESCE(new.email, ''), '@', 1), ''),
    username_base
  );

  candidate_username := username_base;
  LOOP
    BEGIN
      INSERT INTO public.profiles (id, username, display_name)
      VALUES (new.id, candidate_username, display_name_value)
      ON CONFLICT (id) DO NOTHING;
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      attempts := attempts + 1;
      IF attempts > 20 THEN
        RAISE;
      END IF;

      username_suffix := '_' || left(replace(new.id::text, '-', ''), 8);
      IF attempts > 1 THEN
        username_suffix := username_suffix || '_' || attempts::text;
      END IF;
      candidate_username := left(
        username_base,
        30 - char_length(username_suffix)
      ) || username_suffix;
    END;
  END LOOP;

  RETURN new;
END;
$$;
