/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        brand: '#0F172A',
        'brand-dark': '#0F172A',
        accent: '#1E3A5F',
        'accent-hover': '#2B4C7E',
        'accent-soft': '#EAF2FA',
        sage: '#64748B',
        ivory: '#F4F8FB',
        ink: '#0F172A',
        'ink-muted': '#475569',
        'border-warm': '#DCE7F2',
        
        primary: '#0F172A',
        'primary-dark': '#0F172A',
        'primary-light': '#F4F8FB',
        teal: '#1E3A5F',
        'teal-dark': '#1E293B',
        'teal-light': '#EAF2FA',
      }
    },
  },
  plugins: [],
}
