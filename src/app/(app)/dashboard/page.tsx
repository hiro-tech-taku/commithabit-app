import { createClient } from '@/lib/supabase/server'
import type { HabitCategory, HabitFrequency } from '@/types/database'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ToggleHabitButton } from './ToggleHabitButton'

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

  const completedIds = new Set(todayLogs.map((log) => log.habit_id))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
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
          {habits.map((habit) => (
            <div
              key={habit.id}
              className="bg-gray-900 rounded-xl p-4 border border-gray-800 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <ToggleHabitButton
                  habitId={habit.id}
                  loggedDate={today}
                  completed={completedIds.has(habit.id)}
                />
                <div>
                  <Link
                    href={`/habits/${habit.id}`}
                    className="font-medium hover:text-green-400 transition-colors"
                  >
                    {habit.name}
                  </Link>
                  <p className="text-gray-500 text-xs mt-0.5">
                    {categoryLabel(habit.category)} · {frequencyLabel(habit.frequency)}
                  </p>
                </div>
              </div>
              <div className="text-orange-400 text-sm font-medium">🔥 —</div>
            </div>
          ))}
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
