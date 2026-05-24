import { CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react'
import toast from 'react-hot-toast'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface CustomToastProps {
  message: string
  type: ToastType
}

const icons = {
  success: <CheckCircle className="text-teal" size={18} />,
  error: <XCircle className="text-accent" size={18} />,
  warning: <AlertCircle className="text-warning" size={18} />,
  info: <Info className="text-primary" size={18} />,
}

export function showToast(message: string, type: ToastType = 'info') {
  toast.custom(
    (t) => (
      <div
        className={`flex items-center gap-3 px-4 py-3 bg-surface border border-border/50 rounded-xl shadow-card
          ${t.visible ? 'animate-enter' : 'animate-leave'}`}
      >
        {icons[type]}
        <p className="text-sm text-text-primary">{message}</p>
      </div>
    ),
    { duration: 3500 }
  )
}

export default function CustomToast({ message, type }: CustomToastProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-surface border border-border/50 rounded-xl shadow-card">
      {icons[type]}
      <p className="text-sm text-text-primary">{message}</p>
    </div>
  )
}
