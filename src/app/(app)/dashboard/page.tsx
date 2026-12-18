import { createClient } from '@/lib/supabase/server'
import type { HabitCategory, HabitFrequency, HabitLog } from '@/types/database'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ToggleHabitButton } from './ToggleHabitButton'
import { HabitHeatmap } from './HabitHeatmap'
import { ArchiveButton } from './ArchiveButton'
import { calculateStreak } from '@/lib/utils/streak'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: habits, error: habitsError } = await supabase
    .from('habits')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .order('sort_order')

  if (habitsError) {
    throw new Error(`Failed to load habits: ${habitsError.message}`)
  }

  const today = new Date().toISOString().split('T')[0]

  const { data: todayLogs, error: todayLogsError } = await supabase
    .from('habit_logs')
    .select('habit_id')
    .eq('user_id', user.id)
    .eq('logged_date', today)

  if (todayLogsError) {
    throw new Error(`Failed to load today's habit logs: ${todayLogsError.message}`)
  }

  // ヒートマップ用に今年全ログを取得
  const currentYear = new Date().getFullYear()
  const { data: allLogs } = await supabase
    .from('habit_logs')
    .select('*')
    .eq('user_id', user.id)
    .gte('logged_date', `${currentYear}-01-01`)
    .lte('logged_date', `${currentYear}-12-31`)

  // 習慣ごとのストリーク計算用ログ（全期間）
  const { data: streakLogs } = await supabase
    .from('habit_logs')
    .select('*')
    .eq('user_id', user.id)
    .order('logged_date', { ascending: true })

  const completedIds = new Set(todayLogs.map((log) => log.habit_id))

  // 習慣IDごとのログマップ
  const logsByHabit: Record<string, HabitLog[]> = {}
  for (const log of streakLogs ?? []) {
    if (!logsByHabit[log.habit_id]) logsByHabit[log.habit_id] = []
    logsByHabit[log.habit_id].push(log)
  }

  return (
    <div className="space-y-8">
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">ダッシュボード</h1>
          <p className="text-gray-400 text-sm mt-1">
            今日の習慣: {completedIds.size} / {habits?.length ?? 0} 達成
          </p>
        </div>
        <Link
          href="/habits/new"
          className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
        >
          ＋ 習慣を追加
        </Link>
      </div>

      {/* 習慣リスト */}
      {habits && habits.length > 0 ? (
        <div className="space-y-3">
          {habits.map((habit) => {
            const streak = calculateStreak(logsByHabit[habit.id] ?? [])
            return (
              <div
                key={habit.id}
                className="bg-gray-900 rounded-xl p-4 border border-gray-800"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <ToggleHabitButton
                      habitId={habit.id}
                      loggedDate={today}
                      completed={completedIds.has(habit.id)}
                    />
                    <div>
                      <span className="font-medium">{habit.name}</span>
                      <p className="text-gray-500 text-xs mt-0.5">
                        {categoryLabel(habit.category)} · {frequencyLabel(habit.frequency)}
                      </p>
                    </div>
                  </div>
                  <div className="text-orange-400 text-sm font-medium">
                    {streak > 0 ? `🔥 ${streak}日` : '—'}
                  </div>
                </div>

                {/* 編集・アーカイブ */}
                <div className="flex items-center gap-4 mt-3 pl-11">
                  <Link
                    href={`/habits/${habit.id}/edit`}
                    className="text-xs text-gray-500 hover:text-green-400 transition-colors"
                  >
                    編集
                  </Link>
                  <ArchiveButton habitId={habit.id} habitName={habit.name} />
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-900 rounded-2xl border border-gray-800">
          <div className="text-5xl mb-4">🌱</div>
          <h2 className="text-lg font-semibold mb-2">まだ習慣がありません</h2>
          <p className="text-gray-400 text-sm mb-6">最初の習慣を登録しましょう</p>
          <Link
            href="/habits/new"
            className="bg-green-600 hover:bg-green-500 text-white px-6 py-3 rounded-xl font-medium transition-colors"
          >
            ＋ 習慣を追加する
          </Link>
        </div>
      )}

      {/* ヒートマップ */}
      {allLogs && (
        <HabitHeatmap logs={allLogs} year={currentYear} />
      )}
    </div>
  )
}

function categoryLabel(category: HabitCategory) {
  const map: Record<HabitCategory, string> = {
    coding: '💻 コーディング',
    reading: '📚 読書',
    exercise: '🏃 運動',
    other: '⭐ その他',
  }
  return map[category]
}

function frequencyLabel(frequency: HabitFrequency) {
  const map: Record<HabitFrequency, string> = {
    daily: '毎日',
    weekdays: '平日のみ',
    '3per_week': '週3回',
  }
  return map[frequency]
}
