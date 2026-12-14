'use client'

import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError(null)

    const callbackUrl = new URL('/api/auth/callback', window.location.origin)
    callbackUrl.searchParams.set('redirectTo', '/update-password')

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: callbackUrl.toString(),
    })

    setLoading(false)
    if (resetError) {
      setError('再設定メールを送信できませんでした。時間をおいて再度お試しください。')
      return
    }

    setSent(true)
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">🌿 CommitHabit</h1>
          <p className="text-gray-400 mt-2 text-sm">パスワードの再設定</p>
        </div>
        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
          {sent ? (
            <div role="status" className="text-center">
              <h2 className="text-xl font-semibold text-white mb-3">メールを確認してください</h2>
              <p className="text-gray-400 text-sm">
                該当するアカウントがある場合、{email} に再設定リンクを送信しました。
              </p>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-white mb-3">パスワードをお忘れですか？</h2>
              <p className="text-gray-400 text-sm mb-6">
                登録したメールアドレスに再設定リンクを送信します。
              </p>
              {error && (
                <p role="alert" className="mb-4 rounded-lg border border-red-700 bg-red-900/40 p-3 text-sm text-red-300">
                  {error}
                </p>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-300">
                    メールアドレス
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    autoComplete="email"
                    className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="you@example.com"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-green-500 disabled:opacity-50"
                >
                  {loading ? '送信中...' : '再設定メールを送信'}
                </button>
              </form>
            </>
          )}
          <p className="mt-6 text-center text-sm">
            <Link href="/login" className="text-green-400 hover:text-green-300">
              ログインに戻る
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
