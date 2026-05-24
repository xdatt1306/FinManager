import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Plus, Target, AlertCircle, CheckCircle } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import Card, { CardHeader, CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Badge from '../components/ui/Badge'
import { formatCurrency, formatPercentAbs } from '../utils/formatters'
import type { BudgetProgress } from '../types'
import clsx from 'clsx'

const MOCK_BUDGETS: BudgetProgress[] = [
  {
    budget: { id: '1', userId: 'u1', categoryId: 'food', name: 'Food & Dining', amount: 500, spent: 340, currency: 'USD', period: 'MONTHLY', startDate: '2024-01-01', endDate: '2024-01-31', alertThreshold: 80, isActive: true, createdAt: '2024-01-01', category: { id: 'food', name: 'Food & Dining', icon: '🍔', color: '#ff6b6b', type: 'EXPENSE', isDefault: true } },
    spentAmount: 340, remainingAmount: 160, percentageUsed: 68, isOverBudget: false, daysRemaining: 12,
  },
  {
    budget: { id: '2', userId: 'u1', categoryId: 'transport', name: 'Transport', amount: 200, spent: 185, currency: 'USD', period: 'MONTHLY', startDate: '2024-01-01', endDate: '2024-01-31', alertThreshold: 80, isActive: true, createdAt: '2024-01-01', category: { id: 'transport', name: 'Transport', icon: '🚗', color: '#45b7d1', type: 'EXPENSE', isDefault: true } },
    spentAmount: 185, remainingAmount: 15, percentageUsed: 92.5, isOverBudget: false, daysRemaining: 12,
  },
  {
    budget: { id: '3', userId: 'u1', categoryId: 'entertainment', name: 'Entertainment', amount: 150, spent: 210, currency: 'USD', period: 'MONTHLY', startDate: '2024-01-01', endDate: '2024-01-31', alertThreshold: 80, isActive: true, createdAt: '2024-01-01', category: { id: 'entertainment', name: 'Entertainment', icon: '🎮', color: '#6c63ff', type: 'EXPENSE', isDefault: true } },
    spentAmount: 210, remainingAmount: -60, percentageUsed: 140, isOverBudget: true, daysRemaining: 12,
  },
  {
    budget: { id: '4', userId: 'u1', categoryId: 'health', name: 'Health & Fitness', amount: 120, spent: 45, currency: 'USD', period: 'MONTHLY', startDate: '2024-01-01', endDate: '2024-01-31', alertThreshold: 80, isActive: true, createdAt: '2024-01-01', category: { id: 'health', name: 'Health', icon: '💊', color: '#00d4aa', type: 'EXPENSE', isDefault: true } },
    spentAmount: 45, remainingAmount: 75, percentageUsed: 37.5, isOverBudget: false, daysRemaining: 12,
  },
  {
    budget: { id: '5', userId: 'u1', categoryId: 'shopping', name: 'Shopping', amount: 300, spent: 285, currency: 'USD', period: 'MONTHLY', startDate: '2024-01-01', endDate: '2024-01-31', alertThreshold: 80, isActive: true, createdAt: '2024-01-01', category: { id: 'shopping', name: 'Shopping', icon: '🛒', color: '#ffd93d', type: 'EXPENSE', isDefault: true } },
    spentAmount: 285, remainingAmount: 15, percentageUsed: 95, isOverBudget: false, daysRemaining: 12,
  },
]

export default function BudgetPage() {
  const { t } = useTranslation()
  const { currency } = useAppStore()
  const [showAddModal, setShowAddModal] = useState(false)

  const totalBudget = MOCK_BUDGETS.reduce((s, b) => s + b.budget.amount, 0)
  const totalSpent = MOCK_BUDGETS.reduce((s, b) => s + b.spentAmount, 0)
  const overBudgetCount = MOCK_BUDGETS.filter((b) => b.isOverBudget).length
  const overallPct = (totalSpent / totalBudget) * 100

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{t('budget.title')}</h1>
          <p className="text-text-muted text-sm mt-1">{t('budget.subtitle')}</p>
        </div>
        <Button leftIcon={<Plus size={14} />} onClick={() => setShowAddModal(true)}>
          {t('budget.addBudget')}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Budget', value: totalBudget, color: '#6c63ff' },
          { label: 'Total Spent', value: totalSpent, color: '#ff6b6b' },
          { label: 'Remaining', value: totalBudget - totalSpent, color: '#00d4aa' },
          { label: 'Overall Usage', value: null, pct: overallPct, color: overallPct > 90 ? '#ff6b6b' : '#00d4aa' },
        ].map((s) => (
          <Card key={s.label} padding="md">
            <p className="text-xs text-text-muted mb-1">{s.label}</p>
            <p className="text-xl font-bold" style={{ color: s.color }}>
              {s.value !== null ? formatCurrency(s.value, currency) : `${s.pct?.toFixed(1)}%`}
            </p>
          </Card>
        ))}
      </div>

      {/* Alerts */}
      {overBudgetCount > 0 && (
        <div className="flex items-center gap-3 p-4 bg-accent/10 border border-accent/30 rounded-xl">
          <AlertCircle className="text-accent shrink-0" size={18} />
          <p className="text-sm text-text-primary">
            <span className="font-semibold text-accent">{overBudgetCount} budget{overBudgetCount > 1 ? 's' : ''}</span> have exceeded their limits this month.
          </p>
        </div>
      )}

      {/* Budget Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MOCK_BUDGETS.map((bp, i) => {
          const pct = Math.min(bp.percentageUsed, 100)
          const isOver = bp.isOverBudget
          const isWarning = pct >= 80 && !isOver
          const barColor = isOver ? '#ff6b6b' : isWarning ? '#ffd93d' : '#00d4aa'

          return (
            <motion.div
              key={bp.budget.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card hover padding="md">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                      style={{ backgroundColor: `${bp.budget.category?.color || '#6c63ff'}20` }}>
                      {bp.budget.category?.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-primary">{bp.budget.name}</h3>
                      <p className="text-xs text-text-muted capitalize">{bp.budget.period.toLowerCase()}</p>
                    </div>
                  </div>
                  <Badge
                    variant={isOver ? 'error' : isWarning ? 'warning' : 'success'}
                    dot
                  >
                    {isOver ? 'Over' : isWarning ? 'Warning' : 'On Track'}
                  </Badge>
                </div>

                <div className="mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-text-muted">Spent</span>
                    <span className="text-sm font-semibold">
                      <span className={isOver ? 'text-accent' : 'text-text-primary'}>
                        {formatCurrency(bp.spentAmount, currency)}
                      </span>
                      <span className="text-text-muted"> / {formatCurrency(bp.budget.amount, currency)}</span>
                    </span>
                  </div>
                  <div className="h-2.5 bg-surface-2 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, ease: 'easeOut', delay: i * 0.1 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: barColor }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-xs text-text-muted">{formatPercentAbs(Math.min(bp.percentageUsed, 140))} used</span>
                    <span className={clsx('text-xs font-medium', isOver ? 'text-accent' : 'text-text-muted')}>
                      {isOver
                        ? `Over by ${formatCurrency(Math.abs(bp.remainingAmount), currency)}`
                        : `${formatCurrency(bp.remainingAmount, currency)} left`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <span className="text-xs text-text-muted">{bp.daysRemaining} days remaining</span>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">Edit</Button>
                    <Button variant="danger" size="sm">Delete</Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Add Budget Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title={t('budget.addBudget')}>
        <div className="flex flex-col gap-4">
          <Input label={t('budget.budgetName')} placeholder="e.g. Monthly Groceries" />
          <Select
            label={t('transactions.category')}
            options={[
              { value: 'food', label: '🍔 Food & Dining' },
              { value: 'transport', label: '🚗 Transport' },
              { value: 'entertainment', label: '🎮 Entertainment' },
              { value: 'health', label: '💊 Health' },
              { value: 'shopping', label: '🛒 Shopping' },
            ]}
            placeholder="Select category"
          />
          <Input label={t('budget.amount')} type="number" placeholder="0.00" />
          <Select
            label={t('budget.period')}
            options={[
              { value: 'WEEKLY', label: t('budget.weekly') },
              { value: 'MONTHLY', label: t('budget.monthly') },
              { value: 'QUARTERLY', label: t('budget.quarterly') },
              { value: 'YEARLY', label: t('budget.yearly') },
            ]}
          />
          <Input label={t('budget.alertThreshold')} type="number" placeholder="80" hint="Alert when % of budget is used" />
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setShowAddModal(false)}>{t('common.cancel')}</Button>
            <Button fullWidth onClick={() => setShowAddModal(false)}>{t('common.save')}</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  )
}
