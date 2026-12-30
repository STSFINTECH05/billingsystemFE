/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-bg': '#0D0E11',
        'brand-sidebar': '#121419',
        'brand-sidebar-border': 'rgba(229, 193, 88, 0.22)',
        'brand-sidebar-text': '#F6F4EF',
        'brand-card': '#1C1F26',
        'brand-card-inner': '#15181E',
        'brand-border': 'rgba(229, 193, 88, 0.24)',
        'brand-gold': '#E5C158',
        'brand-accent': '#E5C158',
        'brand-accent-hover': '#C49D3B',
        'brand-text': '#F6F4EF',
        'brand-muted': '#A3A8B4',
        'brand-emerald': '#34D399',
        'brand-crimson': '#F87171',
      },
      boxShadow: {
        'amber-shadow': '0 12px 32px -12px rgba(0, 0, 0, 0.65)',
      }
    },
  },
  plugins: [],
}
