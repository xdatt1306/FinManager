import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, CheckCheck, Bell, AlertCircle, TrendingUp, DollarSign, Bot } from 'lucide-react'
import { useNotifications } from '../../hooks/useNotifications'
import { formatRelativeTime } from '../../utils/formatters'
import type { NotificationType } from '../../types'
import clsx from 'clsx'

const typeIcons: Record<NotificationType, { icon: typeof Bell; color: string }> = {
  BUDGET_ALERT: { icon: AlertCircle, color: '#ffd93d' },
  TRANSACTION: { icon: DollarSign, color: '#00d4aa' },
  SAVINGS_MILESTONE: { icon: Check, color: '#6c63ff' },
  PRICE_ALERT: { icon: TrendingUp, color: '#ff6b6b' },
  AI_INSIGHT: { icon: Bot, color: '#6c63ff' },
  SYSTEM: { icon: Bell, color: '#a0aec0' },
}

export default function NotificationPanel() {
  const { notifications, unreadCount, markAsRead, markAllRead, deleteNotification, setNotificationPanelOpen } =
    useNotifications()

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-30"
        onClick={() => setNotificationPanelOpen(false)}
      />

      {/* Panel */}
      <motion.aside
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="fixed right-0 top-0 h-screen w-80 bg-surface/95 backdrop-blur-xl border-l border-border/50
          flex flex-col z-40 shadow-card"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border/50">
          <div>
            <h2 className="font-semibold text-text-primary">Notifications</h2>
            {unreadCount > 0 && (
              <p className="text-xs text-text-muted">{unreadCount} unread</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs text-primary hover:text-primary-light transition-colors flex items-center gap-1"
              >
                <CheckCheck size={14} />
                All read
              </button>
            )}
            <button
              onClick={() => setNotificationPanelOpen(false)}
              className="w-7 h-7 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-all flex items-center justify-center"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 p-6">
              <Bell size={40} className="text-text-muted" />
              <p className="text-text-muted text-sm text-center">
                No notifications yet
              </p>
            </div>
          ) : (
            <div>
              {notifications.map((notif) => {
                const config = typeIcons[notif.type]
                const Icon = config.icon

                return (
                  <div
                    key={notif.id}
                    className={clsx(
                      'flex gap-3 p-4 border-b border-border/30 hover:bg-white/3 transition-colors group relative',
                      !notif.isRead && 'bg-primary/5'
                    )}
                    onClick={() => !notif.isRead && markAsRead(notif.id)}
                  >
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                      style={{ backgroundColor: `${config.color}20` }}
                    >
                      <Icon size={14} style={{ color: config.color }} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary">{notif.title}</p>
                      <p className="text-xs text-text-muted mt-0.5 leading-relaxed line-clamp-2">
                        {notif.message}
                      </p>
                      <p className="text-xs text-text-muted mt-1">
                        {formatRelativeTime(notif.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      {!notif.isRead && (
                        <div className="w-2 h-2 bg-primary rounded-full mt-1" />
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteNotification(notif.id)
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-accent"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </motion.aside>
    </>
  )
}
