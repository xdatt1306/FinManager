import { Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'

const FEATURES = [
  { icon: '📊', title: 'Smart Analytics', desc: 'AI-powered insights into your spending' },
  { icon: '🎯', title: 'Budget Goals', desc: 'Set and track your financial targets' },
  { icon: '📈', title: 'Market Data', desc: 'Real-time crypto, stocks & forex' },
  { icon: '🤖', title: 'AI Assistant', desc: 'Personal financial advisor 24/7' },
]

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-teal/10" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-teal/10 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Zap size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text">FinManager</span>
          </div>

          {/* Hero */}
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-5xl font-bold text-text-primary leading-tight mb-4"
            >
              Take control of{' '}
              <span className="gradient-text">your finances</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-lg text-text-secondary max-w-lg"
            >
              The intelligent platform that helps you track spending, save money,
              and grow your wealth with AI-powered insights.
            </motion.p>

            {/* Features */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-2 gap-4 mt-10"
            >
              {FEATURES.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="glass-card p-4 flex items-start gap-3"
                >
                  <span className="text-2xl">{f.icon}</span>
                  <div>
                    <p className="font-semibold text-text-primary text-sm">{f.title}</p>
                    <p className="text-text-muted text-xs mt-0.5">{f.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Footer */}
          <p className="text-text-muted text-sm">
            © 2024 FinManager. Built with precision for your financial future.
          </p>
        </div>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">FinManager</span>
          </div>

          <Outlet />
        </motion.div>
      </div>
    </div>
  )
}
