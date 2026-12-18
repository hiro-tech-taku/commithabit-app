import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { HabitHeatmap } from '@/app/(app)/dashboard/HabitHeatmap'
import { calculateStreak } from '@/lib/utils/streak'
import type { HabitLog } from '@/types/database'

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const supabase = await createClient()

  // ユーザー名からプロフィールを取得
  // slack_enabled を公開フラグとして使用（PostgRESTキャッシュ問題の回避策）
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, username, display_name, bio, slack_enabled')
    .eq('username', username)
    .single()

  if (profileError || !profile) {
    notFound()
  }

  // 非公開は404
  if (!profile.slack_enabled) {
    notFound()
  }

  // 習慣一覧を取得
  const { data: habits } = await supabase
    .from('habits')
    .select('id, name, category')
    .eq('user_id', profile.id)
    .eq('is_active', true)
    .order('sort_order')

  // 今年の達成ログを取得
  const currentYear = new Date().getFullYear()
  const { data: allLogs } = await supabase
    .from('habit_logs')
    .select('*')
    .eq('user_id', profile.id)
    .gte('logged_date', `${currentYear}-01-01`)
    .lte('logged_date', `${currentYear}-12-31`)

  // ストリーク計算用に全期間ログ取得
  const { data: streakLogs } = await supabase
    .from('habit_logs')
    .select('*')
    .eq('user_id', profile.id)

  const logsByHabit: Record<string, HabitLog[]> = {}
  for (const log of streakLogs ?? []) {
    if (!logsByHabit[log.habit_id]) logsByHabit[log.habit_id] = []
    logsByHabit[log.habit_id].push(log)
  }

  const totalStreak = calculateStreak(streakLogs ?? [])

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center">
          <span className="text-lg font-bold">🌿 CommitHabit</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* プロフィール */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center text-2xl">
            🌿
          </div>
          <div>
            <h1 className="text-2xl font-bold">
              {profile.display_name ?? username}
            </h1>
            <p className="text-gray-400 text-sm">@{username}</p>
            {profile.bio && (
              <p className="text-gray-300 text-sm mt-1">{profile.bio}</p>
            )}
          </div>
        </div>

        {/* 統計 */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
            <div className="text-2xl font-bold text-orange-400">🔥 {totalStreak}</div>
            <div className="text-xs text-gray-400 mt-1">現在の連続日数</div>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
            <div className="text-2xl font-bold text-green-400">{allLogs?.length ?? 0}</div>
            <div className="text-xs text-gray-400 mt-1">今年の達成数</div>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
            <div className="text-2xl font-bold text-blue-400">{habits?.length ?? 0}</div>
            <div className="text-xs text-gray-400 mt-1">継続中の習慣</div>
          </div>
        </div>

        {/* ヒートマップ */}
        {allLogs && <HabitHeatmap logs={allLogs} year={currentYear} />}

        {/* 習慣一覧 */}
        {habits && habits.length > 0 && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
            <h2 className="text-lg font-bold mb-4">継続中の習慣</h2>
            <div className="space-y-3">
              {habits.map((habit) => {
                const streak = calculateStreak(logsByHabit[habit.id] ?? [])
                return (
                  <div
                    key={habit.id}
                    className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0"
                  >
                    <span className="text-sm">{habit.name}</span>
                    {streak > 0 && (
                      <span className="text-xs text-orange-400 font-medium">🔥 {streak}日</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
