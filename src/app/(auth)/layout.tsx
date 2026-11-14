import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'CommitHabit — ログイン',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
