/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dotori: {
          bg: '#0A0A0F',
          card: '#12131D',
          panel: '#0E0F18',
          border: 'rgba(255, 255, 255, 0.1)',
          hover: 'rgba(255, 255, 255, 0.06)',
          active: 'rgba(236, 72, 153, 0.15)',
          pink: '#EC4899',
          indigo: '#6366F1',
          cyan: '#06B6D4'
        }
      },
      fontFamily: {
        sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'Courier New', 'monospace'],
      },
      backgroundImage: {
        'dotori-gradient': 'linear-gradient(135deg, #EC4899 0%, #6366F1 100%)',
        'dotori-glow': 'radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.15) 0%, rgba(236, 72, 153, 0.08) 35%, transparent 70%)',
      }
    },
  },
  plugins: [],
}
