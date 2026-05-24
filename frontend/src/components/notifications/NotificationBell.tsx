import { Bell } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNotifications } from '../../hooks/useNotifications'

export default function NotificationBell() {
  const { unreadCount, toggleNotificationPanel } = useNotifications()

  return (
    <button
      onClick={toggleNotificationPanel}
      className="relative w-9 h-9 rounded-xl bg-surface-2 border border-border flex items-center justify-center
        text-text-muted hover:text-primary hover:border-primary/50 transition-all duration-200"
    >
      <Bell size={16} />
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -top-1 -right-1 min-w-4 h-4 bg-accent rounded-full flex items-center justify-center px-1"
          >
            <span className="text-white text-[10px] font-bold leading-none">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  )
}
