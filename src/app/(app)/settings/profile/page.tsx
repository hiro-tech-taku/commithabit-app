import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileVisibilityForm } from './ProfileVisibilityForm'

export default async function ProfileSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, slack_enabled')
    .eq('id', user.id)
    .single()

  // slack_enabled を公開フラグとして使用（PostgRESTキャッシュ問題の回避策）
  const isPublic = profile?.slack_enabled ?? false

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-2">プロフィール設定</h1>
      <p className="text-gray-400 text-sm mb-8">
        公開設定を変更すると、URLで草をシェアできるようになります。
      </p>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <h2 className="text-lg font-semibold mb-5">公開設定</h2>
        <ProfileVisibilityForm isPublic={isPublic} />
      </div>

      {isPublic && profile?.username && (
        <div className="mt-6 bg-gray-900 rounded-2xl border border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-2">公開URL</h2>
          <p className="text-sm text-gray-400 mb-3">
            このURLをシェアすると、あなたの草が見られます。
          </p>
          <code className="block bg-gray-800 rounded-xl px-4 py-3 text-sm text-green-400 break-all">
            {process.env.NEXT_PUBLIC_APP_URL}/u/{profile.username}
          </code>
        </div>
      )}
    </div>
  )
}
