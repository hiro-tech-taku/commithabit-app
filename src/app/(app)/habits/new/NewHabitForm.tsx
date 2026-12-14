'use client'

import { useActionState } from 'react'
import { createHabit } from '../actions'

export function NewHabitForm() {
  const [state, formAction, pending] = useActionState(createHabit, { error: null })

  return (
    <form
      action={formAction}
      className="mt-6 space-y-5 rounded-2xl border border-gray-800 bg-gray-900 p-6"
    >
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
          autoComplete="off"
          className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="例: 毎日30分コーディング"
        />
      </div>

      <div>
        <label htmlFor="category" className="mb-1 block text-sm font-medium text-gray-300">
          カテゴリ
        </label>
        <select
          id="category"
          name="category"
          defaultValue="coding"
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
          defaultValue="daily"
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

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-green-500 disabled:opacity-50"
      >
        {pending ? '保存中...' : '習慣を追加する'}
      </button>
    </form>
  )
}
