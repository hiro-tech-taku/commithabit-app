'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types/database'

interface HeaderProps {
  profile: Profile | null
}

export function Header({ profile }: HeaderProps) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="bg-gray-950 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/dashboard" className="text-lg font-bold text-white hover:text-green-400 transition-colors">
          🌿 CommitHabit
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-2">
          {profile ? (
            <>
              <Link
                href="/dashboard"
                className="text-gray-400 hover:text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
              >
                ダッシュボード
              </Link>
              <Link
                href={`/u/${profile.username}`}
                className="text-gray-400 hover:text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
                target="_blank"
              >
                公開ページ
              </Link>
              <Link
                href="/settings/slack"
                className="text-gray-400 hover:text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
              >
                ⚙️
              </Link>
              <button
                onClick={handleLogout}
                className="text-gray-400 hover:text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
              >
                ログアウト
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-gray-400 hover:text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
              >
                ログイン
              </Link>
              <Link
                href="/register"
                className="bg-green-600 hover:bg-green-500 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors"
              >
                無料で始める
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
