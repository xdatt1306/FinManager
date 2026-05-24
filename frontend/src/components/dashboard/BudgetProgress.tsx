import { motion } from 'framer-motion'
import { formatCurrency, formatPercentAbs } from '../../utils/formatters'
import type { BudgetProgress as BudgetProgressType } from '../../types'
import clsx from 'clsx'

interface BudgetProgressProps {
  budgets: BudgetProgressType[]
  currency?: string
}

export default function BudgetProgress({ budgets, currency = 'USD' }: BudgetProgressProps) {
  if (!budgets.length) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <p className="text-text-muted text-sm">No budgets set</p>
        <p className="text-text-muted text-xs mt-1">Create budgets to track your spending</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {budgets.slice(0, 4).map((bp) => {
        const pct = Math.min(bp.percentageUsed, 100)
        const isOver = bp.isOverBudget
        const isWarning = pct >= 80 && !isOver

        const barColor = isOver ? '#ff6b6b' : isWarning ? '#ffd93d' : '#00d4aa'

        return (
          <div key={bp.budget.id}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-base">{bp.budget.category?.icon || '📦'}</span>
                <span className="text-sm font-medium text-text-primary">{bp.budget.name}</span>
              </div>
              <div className="text-right">
                <span
                  className={clsx(
                    'text-sm font-semibold',
                    isOver ? 'text-accent' : 'text-text-primary'
                  )}
                >
                  {formatCurrency(bp.spentAmount, currency)}
                </span>
                <span className="text-text-muted text-sm">
                  {' '}/{' '}{formatCurrency(bp.budget.amount, currency)}
                </span>
              </div>
            </div>

            <div className="relative h-2 bg-surface-2 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ backgroundColor: barColor }}
              />
            </div>

            <div className="flex items-center justify-between mt-1">
              <span className="text-xs text-text-muted">
                {formatPercentAbs(pct)} used
              </span>
              {isOver ? (
                <span className="text-xs text-accent font-medium">
                  Over by {formatCurrency(Math.abs(bp.remainingAmount), currency)}
                </span>
              ) : (
                <span className="text-xs text-text-muted">
                  {formatCurrency(bp.remainingAmount, currency)} left
                </span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
