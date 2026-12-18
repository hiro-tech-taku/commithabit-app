'use client'

import { useActionState, useState } from 'react'
import { archiveHabit } from '../habits/actions'

interface ArchiveButtonProps {
  habitId: string
  habitName: string
}

export function ArchiveButton({ habitId, habitName }: ArchiveButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [state, formAction, pending] = useActionState(archiveHabit, { error: null })

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="text-xs text-gray-500 hover:text-red-400 transition-colors"
      >
        アーカイブ
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-2 text-lg font-bold text-white">習慣をアーカイブしますか？</h2>
            <p className="mb-5 text-sm text-gray-400">
              「{habitName}」をアーカイブします。達成ログは保持されます。
            </p>

            {state.error && (
              <p className="mb-3 text-sm text-red-400">{state.error}</p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex-1 rounded-xl border border-gray-700 bg-gray-800 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700 transition-colors"
              >
                キャンセル
              </button>
              <form action={formAction}>
                <input type="hidden" name="habitId" value={habitId} />
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-xl bg-red-700 px-6 py-2 text-sm font-medium text-white hover:bg-red-600 transition-colors disabled:opacity-50"
                >
                  {pending ? '処理中...' : 'アーカイブ'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
