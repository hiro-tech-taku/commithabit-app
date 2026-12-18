import { createClient } from '@/lib/supabase/server'

interface NotifyHabitCompletionParams {
  userId: string
  habitName: string
  loggedDate: string
}

/**
 * 習慣達成時にSlack通知を送信する。
 * slack_webhook_url が未設定の場合は何もしない。
 */
export async function notifyHabitCompletion({
  userId,
  habitName,
  loggedDate,
}: NotifyHabitCompletionParams): Promise<void> {
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('slack_webhook_url')
    .eq('id', userId)
    .single()

  if (!profile?.slack_webhook_url) return

  // 日付を日本語表示に変換（例: 2026-12-19 → 2026年12月19日）
  const [year, month, day] = loggedDate.split('-')
  const dateLabel = `${year}年${parseInt(month)}月${parseInt(day)}日`

  try {
    await fetch(profile.slack_webhook_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `🌿 *「${habitName}」* を達成しました！`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `🌿 *「${habitName}」* を達成しました！\n📅 ${dateLabel}`,
            },
          },
        ],
      }),
    })
  } catch {
    // 通知失敗はサイレントに無視（達成記録自体には影響させない）
    console.error(`Slack通知の送信に失敗しました: habitName=${habitName}`)
  }
}
