'use client'

import { useActionState, useState } from 'react'
import { updateSlackWebhook, testSlackNotification } from './actions'

interface SlackSettingsFormProps {
  currentWebhookUrl: string | null
}

export function SlackSettingsForm({ currentWebhookUrl }: SlackSettingsFormProps) {
  const [state, formAction, pending] = useActionState(updateSlackWebhook, {
    error: null,
    success: false,
  })
  const [testLoading, setTestLoading] = useState(false)
  const [testResult, setTestResult] = useState<{ error: string | null; success: boolean } | null>(null)

  const handleTest = async () => {
    setTestLoading(true)
    setTestResult(null)
    const result = await testSlackNotification()
    setTestResult(result)
    setTestLoading(false)
  }

  return (
    <div className="space-y-6">
      {/* 保存フォーム */}
      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="webhook_url" className="mb-1 block text-sm font-medium text-gray-300">
            Slack Incoming Webhook URL
          </label>
          <input
            id="webhook_url"
            name="webhook_url"
            type="text"
            defaultValue={currentWebhookUrl ?? ''}
            placeholder="https://hooks.slack.com/services/..."
            className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <p className="mt-1.5 text-xs text-gray-500">
            Slack の「Incoming Webhooks」アプリから取得できます。
            <a
              href="https://api.slack.com/messaging/webhooks"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 text-green-400 hover:text-green-300"
            >
              設定方法を確認 →
            </a>
          </p>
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

      {/* テスト送信 */}
      <div className="border-t border-gray-800 pt-5">
        <p className="text-sm text-gray-400 mb-3">
          URLを保存したあと、テスト送信でSlackに届くか確認できます。
        </p>
        <button
          type="button"
          onClick={handleTest}
          disabled={testLoading || !currentWebhookUrl}
          className="rounded-xl border border-gray-700 bg-gray-800 px-6 py-2.5 text-sm font-semibold text-gray-300 transition-colors hover:bg-gray-700 disabled:opacity-40"
        >
          {testLoading ? '送信中...' : 'テスト送信'}
        </button>
        {testResult?.error && (
          <p role="alert" className="mt-2 text-sm text-red-400">{testResult.error}</p>
        )}
        {testResult?.success && (
          <p className="mt-2 text-sm text-green-400">✅ Slackに送信しました！</p>
        )}
      </div>
    </div>
  )
}
