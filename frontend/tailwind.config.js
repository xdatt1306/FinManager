/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0f0f1a',
        surface: '#1a1a2e',
        'surface-2': '#16213e',
        'surface-3': '#0d1b2a',
        primary: '#6c63ff',
        'primary-dark': '#5a52d5',
        'primary-light': '#8b85ff',
        teal: '#00d4aa',
        'teal-dark': '#00b894',
        accent: '#ff6b6b',
        success: '#00d4aa',
        warning: '#ffd93d',
        error: '#ff6b6b',
        info: '#6c63ff',
        'text-primary': '#ffffff',
        'text-secondary': '#a0aec0',
        'text-muted': '#4a5568',
        'border': '#2d3748',
        'border-light': '#4a5568',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-primary': 'linear-gradient(135deg, #6c63ff 0%, #00d4aa 100%)',
        'gradient-dark': 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(108,99,255,0.1) 0%, rgba(0,212,170,0.1) 100%)',
        'gradient-purple': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'gradient-teal': 'linear-gradient(135deg, #00d4aa 0%, #0099cc 100%)',
      },
      boxShadow: {
        'glow-primary': '0 0 20px rgba(108, 99, 255, 0.3)',
        'glow-teal': '0 0 20px rgba(0, 212, 170, 0.3)',
        'glow-accent': '0 0 20px rgba(255, 107, 107, 0.3)',
        'card': '0 4px 20px rgba(0, 0, 0, 0.3)',
        'card-hover': '0 8px 40px rgba(0, 0, 0, 0.4)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
