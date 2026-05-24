import { useEffect, useCallback } from 'react'
import { useAppStore } from '../store/appStore'
import { notificationService } from '../services/notificationService'

export function useNotifications() {
  const {
    notifications,
    unreadCount,
    isNotificationPanelOpen,
    setNotifications,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    setUnreadCount,
    toggleNotificationPanel,
    setNotificationPanelOpen,
  } = useAppStore()

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await notificationService.getNotifications()
      setNotifications(data)
    } catch {
      console.error('Failed to load notifications')
    }
  }, [setNotifications])

  const fetchUnreadCount = useCallback(async () => {
    try {
      const count = await notificationService.getUnreadCount()
      setUnreadCount(count)
    } catch {
      console.error('Failed to load unread count')
    }
  }, [setUnreadCount])

  const markAsRead = useCallback(
    async (id: string) => {
      try {
        await notificationService.markAsRead(id)
        markNotificationRead(id)
      } catch {
        console.error('Failed to mark notification as read')
      }
    },
    [markNotificationRead]
  )

  const markAllRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead()
      markAllNotificationsRead()
    } catch {
      console.error('Failed to mark all notifications as read')
    }
  }, [markAllNotificationsRead])

  const deleteNotification = useCallback(
    async (id: string) => {
      try {
        await notificationService.deleteNotification(id)
        setNotifications(notifications.filter((n) => n.id !== id))
      } catch {
        console.error('Failed to delete notification')
      }
    },
    [notifications, setNotifications]
  )

  useEffect(() => {
    fetchNotifications()
    fetchUnreadCount()

    // Poll every 60 seconds
    const interval = setInterval(() => {
      fetchUnreadCount()
    }, 60000)

    return () => clearInterval(interval)
  }, [fetchNotifications, fetchUnreadCount])

  return {
    notifications,
    unreadCount,
    isNotificationPanelOpen,
    addNotification,
    markAsRead,
    markAllRead,
    deleteNotification,
    toggleNotificationPanel,
    setNotificationPanelOpen,
    fetchNotifications,
  }
}
