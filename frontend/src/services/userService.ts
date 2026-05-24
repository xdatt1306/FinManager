import api from './api'
import type { User } from '../types'

export interface UpdateProfileRequest {
  fullName?: string
  phone?: string
  dateOfBirth?: string
  gender?: string
  bio?: string
  occupation?: string
  address?: string
  city?: string
  country?: string
  latitude?: number
  longitude?: number
  preferredCurrency?: string
  timezone?: string
}

export const userService = {
  getProfile: async (): Promise<User> => {
    const response = await api.get<User>('/users/me')
    return response.data
  },

  updateProfile: async (data: UpdateProfileRequest): Promise<User> => {
    const response = await api.put<User>('/users/me', data)
    return response.data
  },

  uploadAvatar: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post<{ url: string }>('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  deleteAvatar: async (): Promise<void> => {
    await api.delete('/users/me/avatar')
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await api.put('/users/me/password', { currentPassword, newPassword })
  },
}
