import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { TrendingUp, TrendingDown, Wallet, PiggyBank, Plus } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAppStore } from '../store/appStore'
import { useTransactions } from '../hooks/useTransactions'
import { useAuth } from '../hooks/useAuth'
import BalanceCard from '../components/dashboard/BalanceCard'
import StatsCard from '../components/dashboard/StatsCard'
import RecentTransactions from '../components/dashboard/RecentTransactions'
import SpendingChart from '../components/dashboard/SpendingChart'
import BudgetProgress from '../components/dashboard/BudgetProgress'
import AIInsightCard from '../components/dashboard/AIInsightCard'
import MarketOverview from '../components/dashboard/MarketOverview'
import Card, { CardHeader, CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import { generateMockMonthlyData } from '../utils/helpers'
import { MOCK_BALANCE, MOCK_MONTHLY_INCOME, MOCK_MONTHLY_EXPENSE } from '../utils/constants'
import type { AIInsight, BudgetProgress as BudgetProgressType, MarketAsset, Transaction } from '../types'

// Mock data for demo purposes (replace with actual API calls)
const mockInsights: AIInsight[] = [
  {
    id: '1',
    type: 'SPENDING_PATTERN',
    title: 'Dining expenses up 23% this month',
    description: 'You spent $340 on dining this month, compared to $276 last month. Consider meal prepping to save money.',
    impact: 'MEDIUM',
    category: 'Food & Dining',
    potentialSavings: 80,
    suggestedAction: 'Set a $280 monthly dining budget',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    type: 'SAVING_TIP',
    title: 'Great savings rate this month!',
    description: "You're saving 42% of your income. Keep up the great work and consider investing the surplus.",
    impact: 'HIGH',
    suggestedAction: 'Invest $500 in index funds',
    potentialSavings: 2400,
    createdAt: new Date().toISOString(),
  },
]

const mockBudgets: BudgetProgressType[] = [
  {
    budget: {
      id: '1', userId: 'u1', categoryId: 'food', name: 'Food & Dining',
      amount: 500, spent: 340, currency: 'USD', period: 'MONTHLY',
      startDate: '2024-01-01', endDate: '2024-01-31', alertThreshold: 80,
      isActive: true, createdAt: '2024-01-01',
      category: { id: 'food', name: 'Food & Dining', icon: '🍔', color: '#ff6b6b', type: 'EXPENSE', isDefault: true },
    },
    spentAmount: 340,
    remainingAmount: 160,
    percentageUsed: 68,
    isOverBudget: false,
    daysRemaining: 12,
  },
  {
    budget: {
      id: '2', userId: 'u1', categoryId: 'transport', name: 'Transport',
      amount: 200, spent: 185, currency: 'USD', period: 'MONTHLY',
      startDate: '2024-01-01', endDate: '2024-01-31', alertThreshold: 80,
      isActive: true, createdAt: '2024-01-01',
      category: { id: 'transport', name: 'Transport', icon: '🚗', color: '#45b7d1', type: 'EXPENSE', isDefault: true },
    },
    spentAmount: 185,
    remainingAmount: 15,
    percentageUsed: 92.5,
    isOverBudget: false,
    daysRemaining: 12,
  },
  {
    budget: {
      id: '3', userId: 'u1', categoryId: 'entertainment', name: 'Entertainment',
      amount: 150, spent: 210, currency: 'USD', period: 'MONTHLY',
      startDate: '2024-01-01', endDate: '2024-01-31', alertThreshold: 80,
      isActive: true, createdAt: '2024-01-01',
      category: { id: 'entertainment', name: 'Entertainment', icon: '🎮', color: '#6c63ff', type: 'EXPENSE', isDefault: true },
    },
    spentAmount: 210,
    remainingAmount: -60,
    percentageUsed: 140,
    isOverBudget: true,
    daysRemaining: 12,
  },
]

const mockMarketAssets: MarketAsset[] = [
  { symbol: 'BTC', name: 'Bitcoin', type: 'CRYPTO', price: 67542.30, change: 1823.5, changePercent: 2.77, volume: 28_400_000_000, marketCap: 1_320_000_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'ETH', name: 'Ethereum', type: 'CRYPTO', price: 3812.80, change: -45.2, changePercent: -1.17, volume: 14_200_000_000, marketCap: 456_000_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'AAPL', name: 'Apple Inc.', type: 'STOCK', price: 178.95, change: 2.15, changePercent: 1.22, volume: 62_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', type: 'STOCK', price: 875.40, change: 18.2, changePercent: 2.12, volume: 42_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'SOL', name: 'Solana', type: 'CRYPTO', price: 152.30, change: 8.4, changePercent: 5.84, volume: 2_800_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
]

const mockTransactions: Transaction[] = [
  { id: '1', userId: 'u1', type: 'EXPENSE', amount: 45.80, currency: 'USD', description: 'Starbucks Coffee', category: { id: 'food', name: 'Food & Dining', icon: '🍔', color: '#ff6b6b', type: 'EXPENSE', isDefault: true }, status: 'COMPLETED', date: new Date(Date.now() - 2 * 3600000).toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '2', userId: 'u1', type: 'INCOME', amount: 4250.00, currency: 'USD', description: 'Salary Payment', category: { id: 'salary', name: 'Salary', icon: '💰', color: '#00d4aa', type: 'INCOME', isDefault: true }, status: 'COMPLETED', date: new Date(Date.now() - 24 * 3600000).toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '3', userId: 'u1', type: 'EXPENSE', amount: 89.99, currency: 'USD', description: 'Netflix + Spotify', category: { id: 'entertainment', name: 'Entertainment', icon: '🎮', color: '#6c63ff', type: 'EXPENSE', isDefault: true }, status: 'COMPLETED', date: new Date(Date.now() - 48 * 3600000).toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '4', userId: 'u1', type: 'EXPENSE', amount: 32.50, currency: 'USD', description: 'Uber Ride', category: { id: 'transport', name: 'Transport', icon: '🚗', color: '#45b7d1', type: 'EXPENSE', isDefault: true }, status: 'COMPLETED', date: new Date(Date.now() - 72 * 3600000).toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '5', userId: 'u1', type: 'INCOME', amount: 650.00, currency: 'USD', description: 'Freelance Project', category: { id: 'freelance', name: 'Freelance', icon: '💻', color: '#6c63ff', type: 'INCOME', isDefault: true }, status: 'COMPLETED', date: new Date(Date.now() - 96 * 3600000).toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
]

export default function DashboardPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { currency } = useAppStore()
  const monthlyData = generateMockMonthlyData(6)
  const netSavings = MOCK_MONTHLY_INCOME - MOCK_MONTHLY_EXPENSE

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Top Row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-1">
          <BalanceCard
            balance={MOCK_BALANCE}
            change={4230}
            changePercent={3.49}
            currency={currency}
          />
        </div>
        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatsCard
            title={t('dashboard.monthlyIncome')}
            value={MOCK_MONTHLY_INCOME}
            changePercent={8.2}
            icon={TrendingUp}
            iconColor="#00d4aa"
            currency={currency}
            delay={0.1}
          />
          <StatsCard
            title={t('dashboard.monthlyExpense')}
            value={MOCK_MONTHLY_EXPENSE}
            changePercent={-2.1}
            icon={TrendingDown}
            iconColor="#ff6b6b"
            currency={currency}
            delay={0.15}
          />
          <StatsCard
            title={t('dashboard.netSavings')}
            value={netSavings}
            changePercent={15.3}
            icon={PiggyBank}
            iconColor="#6c63ff"
            currency={currency}
            delay={0.2}
          />
        </div>
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Spending Chart */}
        <div className="xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{t('dashboard.spendingOverview')}</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/analytics')}
                className="text-xs"
              >
                {t('common.viewAll')}
              </Button>
            </CardHeader>
            <SpendingChart data={monthlyData} currency={currency} />
          </Card>
        </div>

        {/* Market Overview */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.marketOverview')}</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/market')}
              className="text-xs"
            >
              {t('common.viewAll')}
            </Button>
          </CardHeader>
          <MarketOverview assets={mockMarketAssets} onAssetClick={() => navigate('/market')} />
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{t('dashboard.recentTransactions')}</CardTitle>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus size={14} />}
                onClick={() => navigate('/transactions')}
                className="text-xs"
              >
                Add
              </Button>
            </CardHeader>
            <RecentTransactions
              transactions={mockTransactions}
              currency={currency}
              onViewAll={() => navigate('/transactions')}
            />
          </Card>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          {/* Budget Progress */}
          <Card>
            <CardHeader>
              <CardTitle>{t('dashboard.budgetProgress')}</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/budget')}
                className="text-xs"
              >
                {t('common.viewAll')}
              </Button>
            </CardHeader>
            <BudgetProgress budgets={mockBudgets} currency={currency} />
          </Card>

          {/* AI Insights */}
          <Card>
            <CardHeader>
              <CardTitle>✨ {t('dashboard.aiInsights')}</CardTitle>
            </CardHeader>
            <div className="flex flex-col gap-3">
              {mockInsights.map((insight, i) => (
                <AIInsightCard
                  key={insight.id}
                  insight={insight}
                  delay={i * 0.1}
                  currency={currency}
                />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
