import { useState } from 'react'
import AreaChart from '../charts/AreaChart'
import type { MonthlyTrend } from '../../types'
import clsx from 'clsx'

interface SpendingChartProps {
  data: MonthlyTrend[]
  currency?: string
}

type ViewMode = 'both' | 'income' | 'expense'

export default function SpendingChart({ data, currency = 'USD' }: SpendingChartProps) {
  const [mode, setMode] = useState<ViewMode>('both')

  const chartData = data.map((d) => ({
    month: d.month,
    income: mode !== 'expense' ? d.income : 0,
    expense: mode !== 'income' ? d.expense : 0,
  }))

  const areas = [
    ...(mode !== 'expense' ? [{ key: 'income', color: '#00d4aa', label: 'Income' }] : []),
    ...(mode !== 'income' ? [{ key: 'expense', color: '#ff6b6b', label: 'Expense' }] : []),
  ]

  return (
    <div>
      {/* Toggle */}
      <div className="flex items-center gap-1 mb-4 bg-surface-2 p-1 rounded-xl w-fit">
        {(['both', 'income', 'expense'] as ViewMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all',
              mode === m
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-muted hover:text-text-primary'
            )}
          >
            {m === 'both' ? 'All' : m.charAt(0).toUpperCase() + m.slice(1)}
          </button>
        ))}
      </div>

      <AreaChart
        data={chartData}
        areas={areas}
        xKey="month"
        height={220}
        currency={currency}
      />
    </div>
  )
}
