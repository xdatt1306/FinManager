import api from './api'
import type { Category } from '../types'

export interface CategoryRequest {
  name: string
  icon?: string
  color?: string
  type: 'INCOME' | 'EXPENSE' | 'BOTH'
}

export const categoryService = {
  getCategories: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/categories')
    return response.data
  },

  createCategory: async (data: CategoryRequest): Promise<Category> => {
    const response = await api.post<Category>('/categories', data)
    return response.data
  },

  updateCategory: async (id: string, data: Partial<CategoryRequest>): Promise<Category> => {
    const response = await api.put<Category>(`/categories/${id}`, data)
    return response.data
  },

  deleteCategory: async (id: string): Promise<void> => {
    await api.delete(`/categories/${id}`)
  },
}
