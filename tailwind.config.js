/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        app: {
          bg: '#0A0E1A',
          card: '#111827',
          primary: '#6366F1',
          primaryHover: '#8B5CF6',
          secondary: '#22D3EE',
          success: '#10B981',
          danger: '#EF4444',
          text: '#F1F5F9',
          muted: '#94A3B8',
          border: '#1E293B',
        }
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', '"Liberation Mono"', '"Courier New"', 'monospace'],
      },
      spacing: {
        safe: 'env(safe-area-inset-bottom)',
      }
    },
  },
  plugins: [],
}
