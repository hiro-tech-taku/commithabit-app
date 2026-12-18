'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export type SlackSettingsState = {
  error: string | null
  success: boolean
}

export async function updateSlackWebhook(
  _prevState: SlackSettingsState,
  formData: FormData,
): Promise<SlackSettingsState> {
  const webhookUrl = (formData.get('webhook_url') as string).trim()

  if (webhookUrl && !webhookUrl.startsWith('https://hooks.slack.com/')) {
    return { error: '無効なSlack Webhook URLです。https://hooks.slack.com/ で始まるURLを入力してください。', success: false }
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) redirect('/login')

  const { error } = await supabase
    .from('profiles')
    .update({
      slack_webhook_url: webhookUrl || null,
    })
    .eq('id', user.id)

  if (error) {
    return { error: '保存に失敗しました。時間をおいて再度お試しください。', success: false }
  }

  revalidatePath('/settings/slack')
  return { error: null, success: true }
}

export async function testSlackNotification(): Promise<SlackSettingsState> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('slack_webhook_url')
    .eq('id', user.id)
    .single()

  if (!profile?.slack_webhook_url) {
    return { error: 'Webhook URLが設定されていません。先に保存してください。', success: false }
  }

  try {
    const res = await fetch(profile.slack_webhook_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: '✅ CommitHabit のSlack通知設定が正常に動作しています！',
      }),
    })
    if (!res.ok) {
      return { error: `Slackへの送信に失敗しました（ステータス: ${res.status}）。Webhook URLを確認してください。`, success: false }
    }
  } catch {
    return { error: 'Slackへの接続に失敗しました。Webhook URLを確認してください。', success: false }
  }

  return { error: null, success: true }
}
