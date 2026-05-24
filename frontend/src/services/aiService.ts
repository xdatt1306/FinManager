import api from './api'
import type { AIInsight, ChatMessage, AIResponse } from '../types'

export const aiService = {
  getInsights: async (): Promise<AIInsight[]> => {
    const response = await api.get<AIInsight[]>('/ai/insights')
    return response.data
  },

  chat: async (messages: ChatMessage[], message: string): Promise<AIResponse> => {
    const response = await api.post<AIResponse>('/ai/chat', {
      messages,
      message,
    })
    return response.data
  },

  analyzeSpending: async (period?: string): Promise<AIInsight[]> => {
    const response = await api.post<AIInsight[]>('/ai/analyze-spending', { period })
    return response.data
  },

  getBudgetRecommendations: async (): Promise<AIInsight[]> => {
    const response = await api.get<AIInsight[]>('/ai/budget-recommendations')
    return response.data
  },

  getSavingsTips: async (): Promise<AIInsight[]> => {
    const response = await api.get<AIInsight[]>('/ai/savings-tips')
    return response.data
  },

  predictExpenses: async (months: number): Promise<{ month: string; predicted: number }[]> => {
    const response = await api.post<{ month: string; predicted: number }[]>(
      '/ai/predict-expenses',
      { months }
    )
    return response.data
  },

  detectAnomalies: async (): Promise<
    { transactionId: string; reason: string; severity: string }[]
  > => {
    const response = await api.get('/ai/anomalies')
    return response.data
  },
}
