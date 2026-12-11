/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-bg': '#F8FAFC',
        'brand-card': '#FFFFFF',
        'brand-border': '#E2E8F0',
        'brand-gold': '#FEF3C7',
        'brand-accent': '#0F766E',
        'brand-text': '#0F172A'
      }
    },
  },
  plugins: [],
}