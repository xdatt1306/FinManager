import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Notification } from '../types'

interface AppState {
  sidebarOpen: boolean
  sidebarCollapsed: boolean
  currency: string
  language: string
  notifications: Notification[]
  unreadCount: number
  isNotificationPanelOpen: boolean
}

interface AppActions {
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  toggleSidebarCollapsed: () => void
  setCurrency: (currency: string) => void
  setLanguage: (language: string) => void
  setNotifications: (notifications: Notification[]) => void
  addNotification: (notification: Notification) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  setUnreadCount: (count: number) => void
  toggleNotificationPanel: () => void
  setNotificationPanelOpen: (open: boolean) => void
}

export const useAppStore = create<AppState & AppActions>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      sidebarCollapsed: false,
      currency: 'USD',
      language: 'en',
      notifications: [],
      unreadCount: 0,
      isNotificationPanelOpen: false,

      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      toggleSidebarCollapsed: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      setCurrency: (currency) => set({ currency }),

      setLanguage: (language) => set({ language }),

      setNotifications: (notifications) =>
        set({
          notifications,
          unreadCount: notifications.filter((n) => !n.isRead).length,
        }),

      addNotification: (notification) =>
        set((s) => ({
          notifications: [notification, ...s.notifications],
          unreadCount: s.unreadCount + (notification.isRead ? 0 : 1),
        })),

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
          unreadCount: Math.max(0, s.unreadCount - 1),
        })),

      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
          unreadCount: 0,
        })),

      setUnreadCount: (count) => set({ unreadCount: count }),

      toggleNotificationPanel: () =>
        set((s) => ({ isNotificationPanelOpen: !s.isNotificationPanelOpen })),

      setNotificationPanelOpen: (open) =>
        set({ isNotificationPanelOpen: open }),
    }),
    {
      name: 'finmanager-app',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        currency: state.currency,
        language: state.language,
      }),
    }
  )
)
