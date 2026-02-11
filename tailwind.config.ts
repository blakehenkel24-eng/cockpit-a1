import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Silver Surfer Metallic Palette
        silver: {
          50: '#f8f8f8',
          100: '#f0f0f0',
          200: '#e0e0e0',
          300: '#c0c0c0',
          400: '#a8a8a8',
          500: '#909090',
          600: '#707070',
          700: '#505050',
          800: '#303030',
          900: '#1a1a1a',
        },
        // Dark theme backgrounds
        void: {
          DEFAULT: '#0a0a0a',
          light: '#121214',
          lighter: '#1a1a1f',
        },
        // Metallic accents
        chrome: {
          light: '#e8e8e8',
          DEFAULT: '#c0c0c0',
          dark: '#a8a8a8',
          gradient: 'linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 50%, #a0a0a0 100%)',
        },
        // Cosmic colors for Kanban
        'cosmic-blue': {
          DEFAULT: '#4a90d9',
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#4a90d9',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        'cosmic-purple': {
          DEFAULT: '#9b59b6',
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#9b59b6',
          600: '#9333ea',
          700: '#7e22ce',
          800: '#6b21a8',
          900: '#581c87',
        },
        // Cockpit theme colors
        cockpit: {
          bg: '#0a0a0b',
          card: '#131316',
          border: '#2a2a2f',
          accent: '#C0C0C0',
          text: '#e8e8e8',
          'text-muted': '#909090',
        },
        // Functional colors
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      backdropBlur: {
        glass: '12px',
      },
      boxShadow: {
        'metallic': '0 0 20px rgba(192, 192, 192, 0.4)',
        'metallic-sm': '0 4px 24px rgba(192, 192, 192, 0.1)',
        'metallic-lg': '0 8px 32px rgba(192, 192, 192, 0.15)',
        'glow': '0 0 40px rgba(192, 192, 192, 0.2)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
        'pulse-silver': 'pulseSilver 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseSilver: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(192, 192, 192, 0.2)' },
          '50%': { boxShadow: '0 0 40px rgba(192, 192, 192, 0.4)' },
        },
      },
      backgroundImage: {
        'metallic-gradient': 'linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 50%, #a0a0a0 100%)',
        'metallic-shine': 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
        'void-gradient': 'linear-gradient(135deg, #0a0a0a 0%, #121214 50%, #0a0a0a 100%)',
      },
    },
  },
  plugins: [],
}

export default config
