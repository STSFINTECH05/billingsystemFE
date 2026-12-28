/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-bg': '#ECE6F8',
        'brand-sidebar': '#EDE7FA',
        'brand-sidebar-border': '#DCD3EE',
        'brand-sidebar-text': '#2E1B5B',
        'brand-card': '#FFF9E6',
        'brand-card-inner': '#FFFDF0',
        'brand-border': '#D97706',
        'brand-gold': '#FFF9E6',
        'brand-accent': '#D97706',
        'brand-accent-hover': '#C26405',
        'brand-text': '#1E103E',
        'brand-muted': '#5B4E7A',
        'brand-emerald': '#059669',
        'brand-crimson': '#DC2626',
      },
      boxShadow: {
        'amber-shadow': '0 4px 14px 0 rgba(217, 119, 6, 0.12)',
      }
    },
  },
  plugins: [],
}