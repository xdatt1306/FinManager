import api from './api'
import type { Budget, BudgetProgress } from '../types'

export interface BudgetRequest {
  categoryId: string
  amount: number
  month: number
  year: number
}

export const budgetService = {
  getBudgets: async (month?: number, year?: number): Promise<Budget[]> => {
    const response = await api.get<Budget[]>('/budgets', { params: { month, year } })
    return response.data
  },

  createBudget: async (data: BudgetRequest): Promise<Budget> => {
    const response = await api.post<Budget>('/budgets', data)
    return response.data
  },

  updateBudget: async (id: string, data: Partial<BudgetRequest>): Promise<Budget> => {
    const response = await api.put<Budget>(`/budgets/${id}`, data)
    return response.data
  },

  deleteBudget: async (id: string): Promise<void> => {
    await api.delete(`/budgets/${id}`)
  },

  getBudgetProgress: async (): Promise<BudgetProgress[]> => {
    const response = await api.get<BudgetProgress[]>('/budgets/progress')
    return response.data
  },
}
