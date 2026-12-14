import { Suspense } from 'react'
import { LoginForm } from './LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">🌿 CommitHabit</h1>
          <p className="text-gray-400 mt-2 text-sm">エンジニアの習慣を草で可視化する</p>
        </div>
        <Suspense fallback={<div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 h-80 animate-pulse" />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
