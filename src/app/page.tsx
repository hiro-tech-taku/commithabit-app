import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="text-lg font-bold">🌿 CommitHabit</span>
          <nav className="flex items-center gap-3">
            <Link href="/login" className="text-gray-400 hover:text-white text-sm transition-colors">
              ログイン
            </Link>
            <Link
              href="/register"
              className="bg-green-600 hover:bg-green-500 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors"
            >
              無料で始める
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 pt-24 pb-16 text-center">
        <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
          エンジニアの習慣を
          <br />
          <span className="text-green-400">草で可視化する</span>
        </h1>
        <p className="text-gray-400 text-lg mb-8 max-w-xl mx-auto">
          毎日の習慣をGitHubの草のように記録。
          Slackリマインダーで継続をサポートし、公開URLで草をシェアできます。
        </p>
        <Link
          href="/register"
          className="inline-block bg-green-600 hover:bg-green-500 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors"
        >
          無料で始める →
        </Link>

        {/* ヒートマッププレビュー */}
        <div className="mt-12 bg-gray-900 rounded-2xl p-6 border border-gray-800 max-w-2xl mx-auto">
          <p className="text-gray-500 text-xs mb-3 text-left">📊 年間ヒートマップ（プレビュー）</p>
          <HeatmapPreview />
        </div>
      </section>

      {/* Features */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-10">✨ 特徴</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="text-3xl mb-3">🌿</div>
            <h3 className="font-semibold text-lg mb-2">GitHub草風ヒートマップ</h3>
            <p className="text-gray-400 text-sm">
              GitHubのコントリビューショングラフをそのまま習慣に適用。達成した日が緑で染まっていきます。
            </p>
          </div>
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="text-3xl mb-3">🔔</div>
            <h3 className="font-semibold text-lg mb-2">Slackリマインダー</h3>
            <p className="text-gray-400 text-sm">
              毎日設定した時刻に今日の習慣リストをSlackに通知。日常ツールに溶け込んで継続をサポートします。
            </p>
          </div>
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="text-3xl mb-3">🌐</div>
            <h3 className="font-semibold text-lg mb-2">公開URLでシェア</h3>
            <p className="text-gray-400 text-sm">
              あなたの草をSNSにシェア。OGP対応でTwitter/XにURLを貼るだけでヒートマップがカード表示されます。
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">今日から習慣を始めよう</h2>
        <p className="text-gray-400 mb-8">無料で利用できます。クレジットカード不要。</p>
        <Link
          href="/register"
          className="inline-block bg-green-600 hover:bg-green-500 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors"
        >
          無料で登録する →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-6 text-center text-gray-500 text-sm">
        © 2026 CommitHabit
      </footer>
    </div>
  )
}

// ダミーのヒートマッププレビュー
function HeatmapPreview() {
  const weeks = 26
  const days = 7
  const getColor = (val: number) => {
    if (val === 0) return 'bg-gray-800'
    if (val === 1) return 'bg-green-900'
    if (val === 2) return 'bg-green-700'
    if (val === 3) return 'bg-green-500'
    return 'bg-green-400'
  }

  const cells = Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: days }, (_, d) => {
      const seed = (w * 7 + d) % 5
      return seed < 2 ? 0 : seed < 3 ? 1 : seed < 4 ? 2 : seed < 5 ? 3 : 4
    })
  )

  return (
    <div className="flex gap-1 overflow-x-auto pb-1">
      {cells.map((week, w) => (
        <div key={w} className="flex flex-col gap-1">
          {week.map((val, d) => (
            <div
              key={d}
              className={`w-3 h-3 rounded-sm ${getColor(val)}`}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
