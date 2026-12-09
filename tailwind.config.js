/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-bg': '#FAF7F0',
        'brand-card': '#FFFFFF',
        'brand-border': '#EFE6D5',
        'brand-gold': '#F5E6C4',
        'brand-accent': '#D97706', // amber-600
        'brand-text': '#333333'
      }
    },
  },
  plugins: [],
}