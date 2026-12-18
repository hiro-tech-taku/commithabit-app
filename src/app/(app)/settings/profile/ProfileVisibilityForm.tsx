'use client'

import { useActionState } from 'react'
import { updateProfileVisibility } from './actions'

interface ProfileVisibilityFormProps {
  isPublic: boolean
}

export function ProfileVisibilityForm({ isPublic }: ProfileVisibilityFormProps) {
  const [state, formAction, pending] = useActionState(updateProfileVisibility, {
    error: null,
    success: false,
  })

  return (
    <form action={formAction} className="space-y-5 max-w-lg">
      <div className="space-y-3">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="radio"
            name="visibility"
            value="private"
            defaultChecked={!isPublic}
            className="mt-0.5 w-4 h-4 accent-green-500"
          />
          <div>
            <span className="font-medium text-white">🔒 非公開（本人のみ）</span>
            <p className="text-sm text-gray-400 mt-0.5">
              プロフィールと達成ログは自分だけが見られます
            </p>
          </div>
        </label>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="radio"
            name="visibility"
            value="public"
            defaultChecked={isPublic}
            className="mt-0.5 w-4 h-4 accent-green-500"
          />
          <div>
            <span className="font-medium text-white">🌐 公開</span>
            <p className="text-sm text-gray-400 mt-0.5">
              プロフィールと達成ログが誰でも閲覧できます。SNSでシェアできます。
            </p>
          </div>
        </label>
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-red-400">{state.error}</p>
      )}
      {state.success && (
        <p className="text-sm text-green-400">✅ 保存しました</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-green-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-500 disabled:opacity-50"
      >
        {pending ? '保存中...' : '保存する'}
      </button>
    </form>
  )
}
