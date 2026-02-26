import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        sage: {
          50:  '#f2f7f2',
          100: '#e0eee1',
          200: '#c3ddc5',
          300: '#a8c5ac',
          400: '#7a9e7e',
          500: '#5c8461',
          600: '#4d7353',
          700: '#3d5b42',
          800: '#2e4531',
          900: '#1e2e21',
        },
        lavender: {
          100: '#ede8f5',
          200: '#d4cbe8',
          300: '#b8a9d4',
          400: '#9b86bf',
          500: '#7e64ab',
        },
        cream: '#fdf6ec',
        'blue-pastel': '#9ab8d8',
        'blue-light': '#c5dbf0',
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        serif: ['DM Serif Display', 'Georgia', 'serif'],
      },
      borderRadius: {
        xl: '16px',
        '2xl': '20px',
        '3xl': '28px',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(122,158,126,0.12)',
        'glass-lg': '0 20px 60px rgba(122,158,126,0.18)',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease both',
        'breathe': 'breathe 4s ease-in-out infinite',
        'bounce-soft': 'bounceSoft 1s ease infinite',
        'shimmer': 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeUp: {
          'from': { opacity: '0', transform: 'translateY(20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.6' },
          '50%': { transform: 'scale(1.25)', opacity: '1' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          'from': { backgroundPosition: '200% 0' },
          'to': { backgroundPosition: '-200% 0' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'app-bg': `
          radial-gradient(ellipse 80% 60% at 20% 10%, rgba(184,169,212,0.25) 0%, transparent 60%),
          radial-gradient(ellipse 60% 80% at 80% 80%, rgba(154,184,216,0.2) 0%, transparent 60%),
          radial-gradient(ellipse 50% 50% at 50% 40%, rgba(168,197,172,0.15) 0%, transparent 60%)
        `,
      },
    },
  },
  plugins: [],
}

export default config
