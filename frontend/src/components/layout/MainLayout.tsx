import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import NotificationPanel from '../notifications/NotificationPanel'
import { useAppStore } from '../../store/appStore'

export default function MainLayout() {
  const { isNotificationPanelOpen } = useAppStore()

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
      {isNotificationPanelOpen && <NotificationPanel />}
    </div>
  )
}
