/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        gold: '#1180B0',
        'gold-dark': '#4DB6E2',
        'brand-blue': '#1599CE',
        'brand-deep': '#17649B',
        'brand-orange': '#F39200',
        'brand-green': '#12B778',
        silver: '#A3AEB6',
        ivory: '#FAFAF8',
        charcoal: '#0D141B',
      },
      screens: {
        '2xl': '1536px',
        '3xl': '1920px',
      },
    },
  },
  plugins: [],
}
