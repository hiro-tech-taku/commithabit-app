'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export type ProfileVisibilityState = {
  error: string | null
  success: boolean
}

export async function updateProfileVisibility(
  _prevState: ProfileVisibilityState,
  formData: FormData,
): Promise<ProfileVisibilityState> {
  const visibility = formData.get('visibility') as string

  if (!['private', 'public'].includes(visibility)) {
    return { error: `無効な値です（受け取った値: ${visibility ?? 'なし'}）`, success: false }
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) redirect('/login')

  // PostgRESTのスキーマキャッシュ問題を回避するため
  // すでにキャッシュされている slack_enabled カラムを公開フラグとして使用する
  // true = 公開, false = 非公開
  const isPublic = visibility === 'public'

  const { error } = await supabase
    .from('profiles')
    .update({ slack_enabled: isPublic })
    .eq('id', user.id)

  if (error) {
    return {
      error: `更新に失敗しました: ${error.message} (code: ${error.code})`,
      success: false,
    }
  }

  revalidatePath('/settings/profile')
  return { error: null, success: true }
}
