'use client'

import { useActionState } from 'react'
import { toggleHabitLog } from '../habits/actions'

interface ToggleHabitButtonProps {
  habitId: string
  loggedDate: string
  completed: boolean
}

export function ToggleHabitButton({
  habitId,
  loggedDate,
  completed,
}: ToggleHabitButtonProps) {
  const [state, formAction, pending] = useActionState(toggleHabitLog, { error: null })

  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="habitId" value={habitId} />
        <input type="hidden" name="loggedDate" value={loggedDate} />
        <button
          type="submit"
          disabled={pending}
          aria-label={completed ? '今日の達成を取り消す' : '今日の習慣を達成済みにする'}
          aria-pressed={completed}
          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors disabled:opacity-50
            ${completed
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-gray-600 text-transparent hover:border-green-500'
            }`}
        >
          ✓
        </button>
      </form>
      {state.error && (
        <p role="alert" className="mt-1 max-w-48 text-xs text-red-400">
          {state.error}
        </p>
      )}
    </div>
  )
}
