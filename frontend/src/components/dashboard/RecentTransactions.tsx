import { motion } from 'framer-motion'
import { ArrowUpRight, ArrowDownLeft, ArrowLeftRight } from 'lucide-react'
import { formatCurrency, formatRelativeTime } from '../../utils/formatters'
import type { Transaction } from '../../types'
import clsx from 'clsx'

interface RecentTransactionsProps {
  transactions: Transaction[]
  currency?: string
  onViewAll?: () => void
}

const typeConfig = {
  INCOME: { icon: ArrowDownLeft, color: '#00d4aa', bg: 'bg-teal/10', label: 'Income' },
  EXPENSE: { icon: ArrowUpRight, color: '#ff6b6b', bg: 'bg-accent/10', label: 'Expense' },
  TRANSFER: { icon: ArrowLeftRight, color: '#6c63ff', bg: 'bg-primary/10', label: 'Transfer' },
}

export default function RecentTransactions({
  transactions,
  currency = 'USD',
  onViewAll,
}: RecentTransactionsProps) {
  if (!transactions.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-text-muted text-sm">No transactions yet</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1">
      {transactions.map((tx, i) => {
        const config = typeConfig[tx.type]
        const Icon = config.icon
        const isExpense = tx.type === 'EXPENSE'

        return (
          <motion.div
            key={tx.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group"
          >
            {/* Icon */}
            <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', config.bg)}>
              <Icon size={18} style={{ color: config.color }} />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text-primary truncate">
                {tx.description}
              </p>
              <p className="text-xs text-text-muted">
                {tx.category?.name} · {formatRelativeTime(tx.date)}
              </p>
            </div>

            {/* Amount */}
            <div className="text-right shrink-0">
              <p
                className={clsx(
                  'text-sm font-semibold',
                  isExpense ? 'text-accent' : 'text-teal'
                )}
              >
                {isExpense ? '-' : '+'}{formatCurrency(tx.amount, tx.currency || currency)}
              </p>
              <p className="text-xs text-text-muted capitalize">{tx.status.toLowerCase()}</p>
            </div>
          </motion.div>
        )
      })}

      {onViewAll && (
        <button
          onClick={onViewAll}
          className="mt-2 w-full py-2 text-sm text-primary hover:text-primary-light transition-colors font-medium"
        >
          View all transactions →
        </button>
      )}
    </div>
  )
}
