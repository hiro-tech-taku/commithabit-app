'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types/database'

interface HeaderProps {
  profile: Profile | null
}

export function Header({ profile }: HeaderProps) {
  const router = useRouter()
  const supabase = createClient()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  // メニュー外クリックで閉じる
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header className="bg-gray-950 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/dashboard" className="text-lg font-bold text-white hover:text-green-400 transition-colors">
          🌿 CommitHabit
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          {profile ? (
            <>
              <Link
                href="/dashboard"
                className="text-gray-400 hover:text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
              >
                ダッシュボード
              </Link>

              {/* 設定ドロップダウン */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="text-gray-400 hover:text-white px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-1"
                >
                  ⚙️ 設定
                  <svg
                    className={`w-3 h-3 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-1 w-52 bg-gray-900 border border-gray-700 rounded-xl shadow-lg overflow-hidden z-50">
                    <Link
                      href="/settings/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                    >
                      🌐 プロフィール公開設定
                    </Link>
                    <Link
                      href="/settings/slack"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                    >
                      🔔 Slack通知設定
                    </Link>
                    {profile.username && (
                      <>
                        <div className="border-t border-gray-800 mx-2" />
                        <Link
                          href={`/u/${profile.username}`}
                          onClick={() => setMenuOpen(false)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-3 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                        >
                          👤 公開ページを見る →
                        </Link>
                      </>
                    )}
                    <div className="border-t border-gray-800 mx-2" />
                    <button
                      onClick={() => { setMenuOpen(false); handleLogout() }}
                      className="w-full flex items-center gap-2 px-4 py-3 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors text-left"
                    >
                      🚪 ログアウト
                    </button>
                  </div>
                )}
              </div>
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
