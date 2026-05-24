import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Plus, Target, Plane, Home, Car, Laptop, Trophy, PiggyBank } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import Card, { CardHeader, CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import { formatCurrency, formatDate, formatPercentAbs } from '../utils/formatters'
import type { SavingsGoal } from '../types'
import clsx from 'clsx'

const ICONS: Record<string, React.ReactNode> = {
  travel: <Plane size={20} />,
  home: <Home size={20} />,
  car: <Car size={20} />,
  tech: <Laptop size={20} />,
  emergency: <PiggyBank size={20} />,
  default: <Target size={20} />,
}

const MOCK_GOALS: SavingsGoal[] = [
  { id: '1', userId: 'u1', name: 'Dream Vacation', description: 'Trip to Japan', targetAmount: 5000, currentAmount: 3200, currency: 'USD', targetDate: '2024-12-31', status: 'ACTIVE', icon: 'travel', color: '#6c63ff', createdAt: '2024-01-01', updatedAt: '2024-01-20' },
  { id: '2', userId: 'u1', name: 'Emergency Fund', description: '6 months expenses', targetAmount: 15000, currentAmount: 8500, currency: 'USD', targetDate: '2024-08-31', status: 'ACTIVE', icon: 'emergency', color: '#00d4aa', createdAt: '2024-01-01', updatedAt: '2024-01-20' },
  { id: '3', userId: 'u1', name: 'New MacBook Pro', description: 'For work', targetAmount: 3000, currentAmount: 3000, currency: 'USD', targetDate: '2024-03-31', status: 'COMPLETED', icon: 'tech', color: '#ffd93d', createdAt: '2024-01-01', updatedAt: '2024-01-20' },
  { id: '4', userId: 'u1', name: 'House Down Payment', description: '20% down payment', targetAmount: 80000, currentAmount: 22000, currency: 'USD', targetDate: '2026-12-31', status: 'ACTIVE', icon: 'home', color: '#ff6b6b', createdAt: '2024-01-01', updatedAt: '2024-01-20' },
]

const statusVariant: Record<string, 'success' | 'info' | 'warning' | 'default'> = {
  COMPLETED: 'success',
  ACTIVE: 'info',
  PAUSED: 'warning',
  CANCELLED: 'default',
}

export default function SavingsPage() {
  const { t } = useTranslation()
  const { currency } = useAppStore()
  const [showAddModal, setShowAddModal] = useState(false)
  const [showContributeModal, setShowContributeModal] = useState(false)
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null)

  const totalTarget = MOCK_GOALS.reduce((s, g) => s + g.targetAmount, 0)
  const totalSaved = MOCK_GOALS.reduce((s, g) => s + g.currentAmount, 0)
  const completedCount = MOCK_GOALS.filter((g) => g.status === 'COMPLETED').length

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{t('savings.title')}</h1>
          <p className="text-text-muted text-sm mt-1">{t('savings.subtitle')}</p>
        </div>
        <Button leftIcon={<Plus size={14} />} onClick={() => setShowAddModal(true)}>
          {t('savings.addGoal')}
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Saved', value: formatCurrency(totalSaved, currency), color: '#00d4aa', icon: '💰' },
          { label: 'Total Target', value: formatCurrency(totalTarget, currency), color: '#6c63ff', icon: '🎯' },
          { label: 'Goals Completed', value: `${completedCount} / ${MOCK_GOALS.length}`, color: '#ffd93d', icon: '🏆' },
        ].map((s) => (
          <Card key={s.label} padding="md">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{s.icon}</span>
              <div>
                <p className="text-xs text-text-muted">{s.label}</p>
                <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {MOCK_GOALS.map((goal, i) => {
          const pct = (goal.currentAmount / goal.targetAmount) * 100
          const isComplete = goal.status === 'COMPLETED'
          const daysLeft = Math.max(0, Math.ceil((new Date(goal.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))

          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card hover padding="lg">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center"
                      style={{ backgroundColor: `${goal.color}20`, color: goal.color }}
                    >
                      {ICONS[goal.icon || 'default']}
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-primary">{goal.name}</h3>
                      {goal.description && (
                        <p className="text-xs text-text-muted">{goal.description}</p>
                      )}
                    </div>
                  </div>
                  <Badge variant={statusVariant[goal.status]}>
                    {goal.status.toLowerCase()}
                  </Badge>
                </div>

                {/* Progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-semibold text-text-primary">
                      {formatCurrency(goal.currentAmount, currency)}
                    </span>
                    <span className="text-text-muted">
                      {formatCurrency(goal.targetAmount, currency)}
                    </span>
                  </div>
                  <div className="h-3 bg-surface-2 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(pct, 100)}%` }}
                      transition={{ duration: 1.2, ease: 'easeOut', delay: i * 0.1 + 0.3 }}
                      className="h-full rounded-full relative overflow-hidden"
                      style={{ backgroundColor: goal.color }}
                    >
                      {isComplete && (
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent shimmer" />
                      )}
                    </motion.div>
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <span className="text-xs text-text-muted">{formatPercentAbs(Math.min(pct, 100))} achieved</span>
                    {!isComplete && (
                      <span className="text-xs text-text-muted">
                        {formatCurrency(goal.targetAmount - goal.currentAmount, currency)} to go
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <div className="text-xs text-text-muted">
                    {isComplete ? (
                      <span className="text-teal font-medium flex items-center gap-1">
                        <Trophy size={12} /> Goal achieved!
                      </span>
                    ) : (
                      <>
                        <span>{daysLeft} {t('savings.daysLeft')}</span>
                        <span className="mx-1">·</span>
                        <span>{formatDate(goal.targetDate, 'MMM d, yyyy')}</span>
                      </>
                    )}
                  </div>
                  {!isComplete && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedGoal(goal)
                        setShowContributeModal(true)
                      }}
                    >
                      {t('savings.addContribution')}
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Add Goal Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title={t('savings.addGoal')}>
        <div className="flex flex-col gap-4">
          <Input label={t('savings.goalName')} placeholder="e.g. Dream Vacation" />
          <Input label="Description" placeholder="Optional description" />
          <Input label={t('savings.targetAmount')} type="number" placeholder="0.00" />
          <Input label={t('savings.currentAmount')} type="number" placeholder="0.00" hint="How much you've saved so far" />
          <Input label={t('savings.targetDate')} type="date" />
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setShowAddModal(false)}>{t('common.cancel')}</Button>
            <Button fullWidth onClick={() => setShowAddModal(false)}>{t('common.save')}</Button>
          </div>
        </div>
      </Modal>

      {/* Contribute Modal */}
      <Modal isOpen={showContributeModal} onClose={() => setShowContributeModal(false)} title={t('savings.addContribution')} size="sm">
        <div className="flex flex-col gap-4">
          {selectedGoal && (
            <div className="p-3 bg-primary/5 border border-primary/10 rounded-xl">
              <p className="text-sm font-medium text-text-primary">{selectedGoal.name}</p>
              <p className="text-xs text-text-muted">
                {formatCurrency(selectedGoal.currentAmount, currency)} / {formatCurrency(selectedGoal.targetAmount, currency)}
              </p>
            </div>
          )}
          <Input label="Amount" type="number" placeholder="0.00" />
          <Input label="Date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
          <Input label="Notes" placeholder="Optional notes" />
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setShowContributeModal(false)}>{t('common.cancel')}</Button>
            <Button fullWidth onClick={() => setShowContributeModal(false)}>Add Contribution</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  )
}
