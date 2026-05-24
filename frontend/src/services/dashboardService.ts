import api from './api'
import type { Transaction, Budget, SavingsGoal, MarketAsset, AIInsight, SpendingByCategory } from '../types'

export interface DashboardData {
  totalBalance: number
  monthlyIncome: number
  monthlyExpenses: number
  totalSavings: number
  recentTransactions: Transaction[]
  spendingByCategory: SpendingByCategory[]
  budgets: Budget[]
  topMarketPrices: MarketAsset[]
  month: number
  year: number
}

export const dashboardService = {
  getDashboard: async (month?: number, year?: number): Promise<DashboardData> => {
    const now = new Date()
    const response = await api.get<DashboardData>('/dashboard', {
      params: {
        month: month ?? now.getMonth() + 1,
        year: year ?? now.getFullYear(),
      },
    })
    return response.data
  },
}
