import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '../store/appStore'
import Card, { CardHeader, CardTitle } from '../components/ui/Card'
import AreaChart from '../components/charts/AreaChart'
import BarChart from '../components/charts/BarChart'
import PieChart from '../components/charts/PieChart'
import LineChart from '../components/charts/LineChart'
import { formatCurrency, formatPercentAbs } from '../utils/formatters'
import { generateMockMonthlyData, getChartColor } from '../utils/helpers'
import clsx from 'clsx'

const PERIODS = ['week', 'month', 'quarter', 'year'] as const
type Period = typeof PERIODS[number]

const CATEGORY_SPENDING = [
  { name: 'Food & Dining', value: 340, color: '#ff6b6b' },
  { name: 'Transport', value: 185, color: '#45b7d1' },
  { name: 'Entertainment', value: 210, color: '#6c63ff' },
  { name: 'Shopping', value: 285, color: '#ffd93d' },
  { name: 'Health', value: 45, color: '#00d4aa' },
  { name: 'Utilities', value: 120, color: '#4ecdc4' },
]

const DAILY_SPEND = Array.from({ length: 30 }, (_, i) => {
  const d = new Date()
  d.setDate(d.getDate() - (29 - i))
  return {
    date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    amount: Math.round(50 + Math.random() * 250),
  }
})

const SAVINGS_RATE = [
  { month: 'Aug', rate: 35 },
  { month: 'Sep', rate: 28 },
  { month: 'Oct', rate: 42 },
  { month: 'Nov', rate: 38 },
  { month: 'Dec', rate: 45 },
  { month: 'Jan', rate: 52 },
]

const monthlyData = generateMockMonthlyData(12)

export default function AnalyticsPage() {
  const { t } = useTranslation()
  const { currency } = useAppStore()
  const [period, setPeriod] = useState<Period>('month')

  const totalIncome = monthlyData.reduce((s, d) => s + d.income, 0)
  const totalExpense = monthlyData.reduce((s, d) => s + d.expense, 0)
  const avgSavings = (((totalIncome - totalExpense) / totalIncome) * 100)
  const totalSpentByCategory = CATEGORY_SPENDING.reduce((s, c) => s + c.value, 0)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{t('analytics.title')}</h1>
          <p className="text-text-muted text-sm mt-1">{t('analytics.subtitle')}</p>
        </div>

        {/* Period Selector */}
        <div className="flex gap-1 bg-surface-2 p-1 rounded-xl border border-border">
          {PERIODS.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all',
                period === p ? 'bg-primary text-white' : 'text-text-muted hover:text-text-primary'
              )}
            >
              {t(`analytics.period.${p}`)}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: t('analytics.savingsRate'), value: `${avgSavings.toFixed(1)}%`, color: '#00d4aa', change: '+3.2%' },
          { label: t('analytics.avgDailySpend'), value: formatCurrency(totalExpense / 30, currency), color: '#6c63ff', change: '-5.1%' },
          { label: 'Total Income', value: formatCurrency(totalIncome, currency), color: '#00d4aa', change: '+8.2%' },
          { label: 'Total Expenses', value: formatCurrency(totalExpense, currency), color: '#ff6b6b', change: '+2.4%' },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card padding="md">
              <p className="text-xs text-text-muted mb-1">{kpi.label}</p>
              <p className="text-xl font-bold mb-1" style={{ color: kpi.color }}>{kpi.value}</p>
              <p className={clsx('text-xs font-medium', kpi.change.startsWith('+') ? 'text-teal' : 'text-accent')}>
                {kpi.change} vs last period
              </p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{t('analytics.incomeVsExpense')}</CardTitle>
            </CardHeader>
            <AreaChart
              data={monthlyData}
              areas={[
                { key: 'income', color: '#00d4aa', label: 'Income' },
                { key: 'expense', color: '#ff6b6b', label: 'Expense' },
              ]}
              xKey="month"
              height={260}
              currency={currency}
              showLegend
            />
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('analytics.categoryBreakdown')}</CardTitle>
          </CardHeader>
          <PieChart
            data={CATEGORY_SPENDING}
            height={220}
            innerRadius={55}
            outerRadius={90}
            showLegend={false}
            currency={currency}
          />
          <div className="mt-2 space-y-1.5 max-h-40 overflow-y-auto">
            {CATEGORY_SPENDING.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-xs text-text-secondary">{cat.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-medium text-text-primary">{formatCurrency(cat.value, currency)}</span>
                  <span className="text-xs text-text-muted ml-1">({formatPercentAbs((cat.value / totalSpentByCategory) * 100)})</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('analytics.spendingTrends')}</CardTitle>
          </CardHeader>
          <BarChart
            data={DAILY_SPEND.slice(-14)}
            bars={[{ key: 'amount', color: '#6c63ff', label: 'Daily Spend' }]}
            xKey="date"
            height={240}
            currency={currency}
          />
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('analytics.savingsRate')}</CardTitle>
          </CardHeader>
          <LineChart
            data={SAVINGS_RATE}
            lines={[{ key: 'rate', color: '#00d4aa', label: 'Savings Rate %' }]}
            xKey="month"
            height={240}
          />
          <div className="mt-3 grid grid-cols-3 gap-3">
            {[
              { label: 'Min', value: `${Math.min(...SAVINGS_RATE.map((r) => r.rate))}%`, color: 'text-accent' },
              { label: 'Avg', value: `${(SAVINGS_RATE.reduce((s, r) => s + r.rate, 0) / SAVINGS_RATE.length).toFixed(1)}%`, color: 'text-text-primary' },
              { label: 'Max', value: `${Math.max(...SAVINGS_RATE.map((r) => r.rate))}%`, color: 'text-teal' },
            ].map((s) => (
              <div key={s.label} className="text-center p-2 bg-surface-2 rounded-xl">
                <p className="text-xs text-text-muted">{s.label}</p>
                <p className={clsx('text-sm font-bold', s.color)}>{s.value}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Category Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Spending by Category</CardTitle>
        </CardHeader>
        <BarChart
          data={CATEGORY_SPENDING}
          bars={[{ key: 'value', color: '#6c63ff', label: 'Amount' }]}
          xKey="name"
          height={240}
          currency={currency}
          horizontal
        />
      </Card>
    </motion.div>
  )
}
