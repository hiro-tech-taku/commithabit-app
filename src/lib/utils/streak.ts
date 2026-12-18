import { parseISO, differenceInDays } from 'date-fns'
import type { HabitLog } from '@/types/database'

/**
 * 連続達成日数を計算する。
 * 今日または昨日を起点に、連続して達成した日数を返す。
 */
export function calculateStreak(logs: HabitLog[]): number {
  if (logs.length === 0) return 0

  // ログを logged_date の昇順にユニーク化（同日複数ログを1日として数える）
  const uniqueDates = Array.from(
    new Set(logs.map((log) => log.logged_date))
  ).sort()

  if (uniqueDates.length === 0) return 0

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const lastDate = parseISO(uniqueDates[uniqueDates.length - 1])
  const daysSinceLast = differenceInDays(today, lastDate)

  // 最後の達成が2日以上前ならストリーク切れ
  if (daysSinceLast > 1) return 0

  let streak = 1
  for (let i = uniqueDates.length - 2; i >= 0; i--) {
    const current = parseISO(uniqueDates[i])
    const next = parseISO(uniqueDates[i + 1])
    if (differenceInDays(next, current) === 1) {
      streak++
    } else {
      break
    }
  }

  return streak
}
