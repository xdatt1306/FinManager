import api from './api'
import type { SavingsGoal, SavingsContribution } from '../types'

export interface SavingsGoalRequest {
  name: string
  targetAmount: number
  currency?: string
  targetDate: string
  description?: string
  icon?: string
  color?: string
}

export const savingsService = {
  getGoals: async (): Promise<SavingsGoal[]> => {
    const response = await api.get<SavingsGoal[]>('/savings')
    return response.data
  },

  createGoal: async (data: SavingsGoalRequest): Promise<SavingsGoal> => {
    const response = await api.post<SavingsGoal>('/savings', data)
    return response.data
  },

  updateGoal: async (id: string, data: Partial<SavingsGoalRequest>): Promise<SavingsGoal> => {
    const response = await api.put<SavingsGoal>(`/savings/${id}`, data)
    return response.data
  },

  deleteGoal: async (id: string): Promise<void> => {
    await api.delete(`/savings/${id}`)
  },

  contribute: async (id: string, amount: number, notes?: string): Promise<SavingsGoal> => {
    const response = await api.post<SavingsGoal>(`/savings/${id}/contribute`, { amount, notes })
    return response.data
  },

  getContributions: async (goalId: string): Promise<SavingsContribution[]> => {
    const response = await api.get<SavingsContribution[]>(`/savings/${goalId}/contributions`)
    return response.data
  },
}
