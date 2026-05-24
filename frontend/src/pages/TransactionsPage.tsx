import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import {
  Plus, Search, Filter, Download, ArrowUpRight, ArrowDownLeft,
  ArrowLeftRight, Trash2, Edit, ChevronLeft, ChevronRight
} from 'lucide-react'
import { useAppStore } from '../store/appStore'
import Card, { CardHeader, CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import Select from '../components/ui/Select'
import { formatCurrency, formatDate } from '../utils/formatters'
import type { Transaction, TransactionType } from '../types'
import clsx from 'clsx'

// Mock data
const MOCK_TRANSACTIONS: Transaction[] = Array.from({ length: 25 }, (_, i) => {
  const types: TransactionType[] = ['INCOME', 'EXPENSE', 'TRANSFER']
  const type = types[i % 3]
  const categories = [
    { id: 'food', name: 'Food & Dining', icon: '🍔', color: '#ff6b6b', type: 'EXPENSE' as const, isDefault: true },
    { id: 'salary', name: 'Salary', icon: '💰', color: '#00d4aa', type: 'INCOME' as const, isDefault: true },
    { id: 'transport', name: 'Transport', icon: '🚗', color: '#45b7d1', type: 'EXPENSE' as const, isDefault: true },
  ]
  const statuses = ['COMPLETED', 'PENDING', 'FAILED'] as const
  const descs = ['Coffee Shop', 'Salary', 'Uber', 'Netflix', 'Amazon', 'Grocery', 'Gym', 'Restaurant', 'Gas', 'Hotel']
  const d = new Date()
  d.setDate(d.getDate() - i)
  return {
    id: `tx-${i}`,
    userId: 'u1',
    type,
    amount: Math.round((50 + Math.random() * 2000) * 100) / 100,
    currency: 'USD',
    description: descs[i % descs.length],
    category: categories[i % 3],
    status: statuses[i % 3],
    date: d.toISOString(),
    createdAt: d.toISOString(),
    updatedAt: d.toISOString(),
  }
})

const typeConfig = {
  INCOME: { icon: ArrowDownLeft, color: '#00d4aa', label: 'Income' },
  EXPENSE: { icon: ArrowUpRight, color: '#ff6b6b', label: 'Expense' },
  TRANSFER: { icon: ArrowLeftRight, color: '#6c63ff', label: 'Transfer' },
}

const statusVariant: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
  COMPLETED: 'success',
  PENDING: 'warning',
  FAILED: 'error',
  CANCELLED: 'default',
}

const PAGE_SIZE = 10

export default function TransactionsPage() {
  const { t } = useTranslation()
  const { currency } = useAppStore()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('ALL')
  const [page, setPage] = useState(0)
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null)

  const filtered = MOCK_TRANSACTIONS.filter((tx) => {
    if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false
    if (search && !tx.description.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const totalIncome = filtered.filter((t) => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0)
  const totalExpense = filtered.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{t('transactions.title')}</h1>
          <p className="text-text-muted text-sm mt-1">{t('transactions.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" leftIcon={<Download size={14} />}>
            Export
          </Button>
          <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowAddModal(true)}>
            {t('transactions.addTransaction')}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Transactions', value: filtered.length, isCurrency: false },
          { label: 'Total Income', value: totalIncome, isCurrency: true, color: '#00d4aa' },
          { label: 'Total Expenses', value: totalExpense, isCurrency: true, color: '#ff6b6b' },
          { label: 'Net', value: totalIncome - totalExpense, isCurrency: true, color: '#6c63ff' },
        ].map((stat) => (
          <Card key={stat.label} padding="md">
            <p className="text-xs text-text-muted mb-1">{stat.label}</p>
            <p className="text-xl font-bold" style={{ color: stat.color || '#ffffff' }}>
              {stat.isCurrency ? formatCurrency(stat.value as number, currency) : stat.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder={t('common.search')}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0) }}
              leftIcon={<Search size={16} />}
            />
          </div>
          <div className="flex gap-2">
            {['ALL', 'INCOME', 'EXPENSE', 'TRANSFER'].map((type) => (
              <button
                key={type}
                onClick={() => { setTypeFilter(type); setPage(0) }}
                className={clsx(
                  'px-3 py-2 rounded-xl text-xs font-medium transition-all',
                  typeFilter === type
                    ? 'bg-primary text-white'
                    : 'bg-surface-2 text-text-muted hover:text-text-primary border border-border'
                )}
              >
                {type === 'ALL' ? 'All' : type.charAt(0) + type.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/50">
                {['Transaction', 'Category', 'Date', 'Amount', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((tx, i) => {
                const config = typeConfig[tx.type]
                const Icon = config.icon
                return (
                  <motion.tr
                    key={tx.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-border/30 hover:bg-white/3 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${config.color}20` }}>
                          <Icon size={15} style={{ color: config.color }} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-text-primary">{tx.description}</p>
                          <p className="text-xs text-text-muted">{tx.type.toLowerCase()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-text-secondary">
                        {tx.category?.icon} {tx.category?.name}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-text-secondary">{formatDate(tx.date)}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={clsx('text-sm font-semibold', tx.type === 'INCOME' ? 'text-teal' : 'text-accent')}>
                        {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount, tx.currency)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={statusVariant[tx.status] || 'default'} dot>
                        {tx.status.toLowerCase()}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button className="p-1.5 text-text-muted hover:text-primary transition-colors rounded-lg hover:bg-primary/10">
                          <Edit size={14} />
                        </button>
                        <button className="p-1.5 text-text-muted hover:text-accent transition-colors rounded-lg hover:bg-accent/10">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-border/50">
          <p className="text-sm text-text-muted">
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="w-8 h-8 rounded-lg bg-surface-2 border border-border flex items-center justify-center
                text-text-muted hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className={clsx(
                  'w-8 h-8 rounded-lg text-sm font-medium transition-all',
                  page === i ? 'bg-primary text-white' : 'bg-surface-2 border border-border text-text-muted hover:text-primary'
                )}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              className="w-8 h-8 rounded-lg bg-surface-2 border border-border flex items-center justify-center
                text-text-muted hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </Card>

      {/* Add Transaction Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={t('transactions.addTransaction')}
        size="md"
      >
        <div className="flex flex-col gap-4">
          <Select
            label={t('transactions.category')}
            options={[
              { value: 'food', label: '🍔 Food & Dining' },
              { value: 'transport', label: '🚗 Transport' },
              { value: 'entertainment', label: '🎮 Entertainment' },
              { value: 'salary', label: '💰 Salary' },
              { value: 'freelance', label: '💻 Freelance' },
              { value: 'other', label: '📝 Other' },
            ]}
            placeholder="Select category"
          />
          <Input label={t('transactions.amount')} type="number" placeholder="0.00" />
          <Input label={t('transactions.description')} placeholder="Description" />
          <Input label={t('transactions.date')} type="date" defaultValue={new Date().toISOString().split('T')[0]} />
          <Select
            label="Type"
            options={[
              { value: 'EXPENSE', label: 'Expense' },
              { value: 'INCOME', label: 'Income' },
              { value: 'TRANSFER', label: 'Transfer' },
            ]}
          />
          <div className="flex gap-3 mt-2">
            <Button variant="secondary" fullWidth onClick={() => setShowAddModal(false)}>
              {t('common.cancel')}
            </Button>
            <Button fullWidth onClick={() => setShowAddModal(false)}>
              {t('common.save')}
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  )
}
