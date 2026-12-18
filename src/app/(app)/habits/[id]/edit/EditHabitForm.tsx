'use client'

import { useActionState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { updateHabit } from '../../actions'
import type { Habit } from '@/types/database'

interface EditHabitFormProps {
  habit: Habit
}

export function EditHabitForm({ habit }: EditHabitFormProps) {
  const router = useRouter()
  const [state, formAction, pending] = useActionState(updateHabit, { error: null })
  // 一度でも送信されたかを追跡する
  const submitted = useRef(false)

  useEffect(() => {
    if (pending) {
      submitted.current = true
    }
  }, [pending])

  useEffect(() => {
    // 送信済み かつ 処理完了 かつ エラーなし → ダッシュボードへ
    if (submitted.current && !pending && state.error === null) {
      router.push('/dashboard')
    }
  }, [state, pending, router])

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">習慣を編集</h1>

      <form
        action={formAction}
        className="space-y-5 rounded-2xl border border-gray-800 bg-gray-900 p-6"
      >
        <input type="hidden" name="habitId" value={habit.id} />

        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-300">
            習慣名
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            maxLength={60}
            defaultValue={habit.name}
            className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-gray-300">
            カテゴリ
          </label>
          <select
            id="category"
            name="category"
            defaultValue={habit.category}
            className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="coding">💻 コーディング</option>
            <option value="reading">📚 読書</option>
            <option value="exercise">🏃 運動</option>
            <option value="other">⭐ その他</option>
          </select>
        </div>

        <div>
          <label htmlFor="frequency" className="mb-1 block text-sm font-medium text-gray-300">
            頻度
          </label>
          <select
            id="frequency"
            name="frequency"
            defaultValue={habit.frequency}
            className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="daily">毎日</option>
            <option value="weekdays">平日のみ</option>
            <option value="3per_week">週3回</option>
          </select>
        </div>

        {state.error && (
          <p role="alert" className="text-sm text-red-400">
            {state.error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={pending}
            className="flex-1 rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-green-500 disabled:opacity-50"
          >
            {pending ? '保存中...' : '保存する'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 font-semibold text-gray-300 transition-colors hover:bg-gray-700"
          >
            キャンセル
          </button>
        </div>
      </form>
    </div>
  )
}
