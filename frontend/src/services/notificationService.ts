import api from './api'
import type { Notification } from '../types'

export const notificationService = {
  getNotifications: async (page = 0, size = 20): Promise<Notification[]> => {
    const response = await api.get<Notification[]>('/notifications', {
      params: { page, size },
    })
    return response.data
  },

  getUnreadCount: async (): Promise<number> => {
    const response = await api.get<{ count: number }>('/notifications/unread-count')
    return response.data.count
  },

  markAsRead: async (id: string): Promise<void> => {
    await api.put(`/notifications/${id}/read`)
  },

  markAllAsRead: async (): Promise<void> => {
    await api.put('/notifications/read-all')
  },

  deleteNotification: async (id: string): Promise<void> => {
    await api.delete(`/notifications/${id}`)
  },

  updatePreferences: async (prefs: Record<string, boolean>): Promise<void> => {
    await api.put('/notifications/preferences', prefs)
  },

  getPreferences: async (): Promise<Record<string, boolean>> => {
    const response = await api.get<Record<string, boolean>>('/notifications/preferences')
    return response.data
  },
}
