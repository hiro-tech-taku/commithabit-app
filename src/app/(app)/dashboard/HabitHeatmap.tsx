'use client'

import { useMemo } from 'react'
import CalendarHeatmap from 'react-calendar-heatmap'
import type { ReactCalendarHeatmapValue } from 'react-calendar-heatmap'
import { format, startOfYear, endOfYear, parseISO } from 'date-fns'
import type { HabitLog } from '@/types/database'

type HeatmapValue = ReactCalendarHeatmapValue<Date> & { count?: number }

interface HabitHeatmapProps {
  logs: HabitLog[]
  year: number
}

export function HabitHeatmap({ logs, year }: HabitHeatmapProps) {
  const data = useMemo(() => {
    const countByDate: Record<string, number> = {}
    logs.forEach((log) => {
      const d = format(parseISO(log.logged_date), 'yyyy-MM-dd')
      countByDate[d] = (countByDate[d] ?? 0) + 1
    })
    return Object.entries(countByDate).map(([date, count]) => ({
      date: new Date(date),
      count,
    }))
  }, [logs])

  const startDate = startOfYear(new Date(year, 0, 1))
  const endDate = endOfYear(new Date(year, 0, 1))

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      <h2 className="text-lg font-bold mb-4">📊 {year}年の達成記録</h2>
      <div className="overflow-x-auto">
        {/* カスタム色はグローバルCSSで定義する */}
        <style>{`
          .react-calendar-heatmap .color-empty { fill: #1f2937; }
          .react-calendar-heatmap .color-scale-1 { fill: #14532d; }
          .react-calendar-heatmap .color-scale-2 { fill: #16a34a; }
          .react-calendar-heatmap .color-scale-3 { fill: #22c55e; }
          .react-calendar-heatmap .color-scale-4 { fill: #4ade80; }
          .react-calendar-heatmap text { fill: #6b7280; font-size: 8px; }
        `}</style>
        <CalendarHeatmap
          startDate={startDate}
          endDate={endDate}
          values={data}
          classForValue={(value: HeatmapValue | undefined) => {
            if (!value || !value.count) return 'color-empty'
            if (value.count >= 4) return 'color-scale-4'
            if (value.count >= 3) return 'color-scale-3'
            if (value.count >= 2) return 'color-scale-2'
            return 'color-scale-1'
          }}
          titleForValue={(value: HeatmapValue | undefined) =>
            value?.count
              ? `${format(value.date, 'yyyy-MM-dd')}: ${value.count}件達成`
              : '達成なし'
          }
          showWeekdayLabels
        />
      </div>
      <div className="flex items-center gap-2 mt-3 justify-end text-xs text-gray-500">
        <span>少</span>
        {[
          { cls: 'color-empty', fill: '#1f2937' },
          { cls: 'color-scale-1', fill: '#14532d' },
          { cls: 'color-scale-2', fill: '#16a34a' },
          { cls: 'color-scale-3', fill: '#22c55e' },
          { cls: 'color-scale-4', fill: '#4ade80' },
        ].map(({ cls, fill }) => (
          <svg key={cls} width="12" height="12" viewBox="0 0 12 12">
            <rect width="10" height="10" x="1" y="1" rx="2" fill={fill} />
          </svg>
        ))}
        <span>多</span>
      </div>
    </div>
  )
}
