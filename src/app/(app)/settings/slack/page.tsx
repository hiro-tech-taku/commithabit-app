import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SlackSettingsForm } from './SlackSettingsForm'
import Link from 'next/link'

export default async function SlackSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('slack_webhook_url')
    .eq('id', user.id)
    .single()

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <Link href="/settings/profile" className="text-gray-500 hover:text-gray-300 text-sm">
          プロフィール設定
        </Link>
        <span className="text-gray-700">/</span>
        <span className="text-sm text-white">Slack通知</span>
      </div>

      <h1 className="text-2xl font-bold mb-2">Slack通知設定</h1>
      <p className="text-gray-400 text-sm mb-8">
        習慣を達成したときにSlackへ通知を送れます。
      </p>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <SlackSettingsForm currentWebhookUrl={profile?.slack_webhook_url ?? null} />
      </div>
    </div>
  )
}
