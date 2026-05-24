import api from './api'
import type { AnalyticsSummary } from '../types'

export interface MonthlyData {
  month: number
  monthName: string
  income: number
  expenses: number
  net: number
}

export interface CategorySpending {
  categoryName: string
  categoryColor?: string
  amount: number
  percentage: number
}

export interface AnalyticsData {
  monthlyTrend: MonthlyData[]
  categoryBreakdown: CategorySpending[]
  totalIncome: number
  totalExpenses: number
  netSavings: number
  year: number
}

export const analyticsService = {
  getAnalytics: async (year?: number): Promise<AnalyticsData> => {
    const response = await api.get<AnalyticsData>('/analytics', {
      params: { year: year ?? new Date().getFullYear() },
    })
    return response.data
  },

  getSummary: async (period?: string): Promise<AnalyticsSummary> => {
    const response = await api.get<AnalyticsSummary>('/analytics/summary', {
      params: { period },
    })
    return response.data
  },
}
