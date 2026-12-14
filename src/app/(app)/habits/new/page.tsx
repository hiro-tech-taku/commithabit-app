import Link from 'next/link'
import { NewHabitForm } from './NewHabitForm'

export default function NewHabitPage() {
  return (
    <div className="mx-auto max-w-lg">
      <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
        ← ダッシュボードに戻る
      </Link>
      <h1 className="mt-5 text-2xl font-bold">習慣を追加</h1>
      <p className="mt-2 text-sm text-gray-400">
        続けたい習慣を登録して、毎日の達成を記録しましょう。
      </p>
      <NewHabitForm />
    </div>
  )
}
