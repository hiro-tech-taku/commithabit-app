'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { notifyHabitCompletion } from '@/lib/slack/notify'

export type HabitActionState = {
  error: string | null
}

const createHabitSchema = z.object({
  name: z.string().trim().min(1, '習慣名を入力してください').max(60, '習慣名は60文字以内で入力してください'),
  category: z.enum(['coding', 'reading', 'exercise', 'other']),
  frequency: z.enum(['daily', 'weekdays', '3per_week']),
})

const updateHabitSchema = createHabitSchema.extend({
  habitId: z.string().uuid(),
})

const archiveHabitSchema = z.object({
  habitId: z.string().uuid(),
})

const toggleLogSchema = z.object({
  habitId: z.string().uuid(),
  loggedDate: z.iso.date(),
})

async function getAuthenticatedUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    return { supabase: null, user: null }
  }

  return { supabase, user }
}

export async function createHabit(
  _previousState: HabitActionState,
  formData: FormData,
): Promise<HabitActionState> {
  const parsed = createHabitSchema.safeParse({
    name: formData.get('name'),
    category: formData.get('category'),
    frequency: formData.get('frequency'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '入力内容を確認してください' }
  }

  const { supabase, user } = await getAuthenticatedUser()
  if (!supabase || !user) {
    return { error: 'ログイン状態を確認できません。再度ログインしてください。' }
  }

  const { error } = await supabase.from('habits').insert({
    user_id: user.id,
    name: parsed.data.name,
    category: parsed.data.category,
    frequency: parsed.data.frequency,
  })

  if (error) {
    return { error: '習慣を保存できませんでした。時間をおいて再度お試しください。' }
  }

  revalidatePath('/dashboard')
  redirect('/dashboard')
}

export async function updateHabit(
  _previousState: HabitActionState,
  formData: FormData,
): Promise<HabitActionState> {
  const parsed = updateHabitSchema.safeParse({
    habitId: formData.get('habitId'),
    name: formData.get('name'),
    category: formData.get('category'),
    frequency: formData.get('frequency'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '入力内容を確認してください' }
  }

  const { supabase, user } = await getAuthenticatedUser()
  if (!supabase || !user) {
    return { error: 'ログイン状態を確認できません。再度ログインしてください。' }
  }

  const { data: habit, error } = await supabase
    .from('habits')
    .update({
      name: parsed.data.name,
      category: parsed.data.category,
      frequency: parsed.data.frequency,
    })
    .eq('id', parsed.data.habitId)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .select('id')
    .maybeSingle()

  if (error) {
    return { error: '習慣を更新できませんでした。時間をおいて再度お試しください。' }
  }
  if (!habit) {
    return { error: 'この習慣は見つからないか、更新できません。' }
  }

  revalidatePath('/dashboard')
  return { error: null }
}

export async function archiveHabit(
  _previousState: HabitActionState,
  formData: FormData,
): Promise<HabitActionState> {
  const parsed = archiveHabitSchema.safeParse({
    habitId: formData.get('habitId'),
  })

  if (!parsed.success) {
    return { error: 'アーカイブする習慣が正しくありません。' }
  }

  const { supabase, user } = await getAuthenticatedUser()
  if (!supabase || !user) {
    return { error: 'ログイン状態を確認できません。再度ログインしてください。' }
  }

  const { data: habit, error } = await supabase
    .from('habits')
    .update({ is_active: false })
    .eq('id', parsed.data.habitId)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .select('id')
    .maybeSingle()

  if (error) {
    return { error: '習慣をアーカイブできませんでした。時間をおいて再度お試しください。' }
  }
  if (!habit) {
    return { error: 'この習慣は見つからないか、アーカイブできません。' }
  }

  revalidatePath('/dashboard')
  return { error: null }
}

export async function toggleHabitLog(
  _previousState: HabitActionState,
  formData: FormData,
): Promise<HabitActionState> {
  const parsed = toggleLogSchema.safeParse({
    habitId: formData.get('habitId'),
    loggedDate: formData.get('loggedDate'),
  })

  if (!parsed.success) {
    return { error: '記録する習慣または日付が正しくありません。' }
  }

  const { supabase, user } = await getAuthenticatedUser()
  if (!supabase || !user) {
    return { error: 'ログイン状態を確認できません。再度ログインしてください。' }
  }

  const { data: habit, error: habitError } = await supabase
    .from('habits')
    .select('id')
    .eq('id', parsed.data.habitId)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .maybeSingle()

  if (habitError) {
    return { error: '習慣を確認できませんでした。時間をおいて再度お試しください。' }
  }
  if (!habit) {
    return { error: 'この習慣は見つからないか、記録できません。' }
  }

  const { data: existingLog, error: logError } = await supabase
    .from('habit_logs')
    .select('id')
    .eq('habit_id', habit.id)
    .eq('user_id', user.id)
    .eq('logged_date', parsed.data.loggedDate)
    .maybeSingle()

  if (logError) {
    return { error: '達成記録を確認できませんでした。時間をおいて再度お試しください。' }
  }

  const mutation = existingLog
    ? await supabase
      .from('habit_logs')
      .delete()
      .eq('id', existingLog.id)
      .eq('user_id', user.id)
    : await supabase.from('habit_logs').insert({
      habit_id: habit.id,
      user_id: user.id,
      logged_date: parsed.data.loggedDate,
    })

  if (mutation.error) {
    return { error: '達成記録を更新できませんでした。時間をおいて再度お試しください。' }
  }

  // 達成記録を追加したときのみSlack通知を送信
  if (!existingLog) {
    const { data: habitData } = await supabase
      .from('habits')
      .select('name')
      .eq('id', habit.id)
      .single()

    if (habitData) {
      await notifyHabitCompletion({
        userId: user.id,
        habitName: habitData.name,
        loggedDate: parsed.data.loggedDate,
      })
    }
  }

  revalidatePath('/dashboard')
  return { error: null }
}
