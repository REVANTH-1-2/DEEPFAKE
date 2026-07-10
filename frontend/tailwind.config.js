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
        cyber: {
          dark: '#0a0f1d',
          darker: '#050811',
          card: 'rgba(13, 20, 38, 0.45)',
          border: 'rgba(56, 189, 248, 0.15)',
          glow: 'rgba(56, 189, 248, 0.05)',
          cyan: '#06b6d4',
          emerald: '#10b981',
          crimson: '#f43f5e',
        }
      },
      backgroundImage: {
        'cyber-gradient': 'linear-gradient(135deg, #050811 0%, #0a0f1d 50%, #0e172c 100%)',
        'glow-radial': 'radial-gradient(circle at center, rgba(6, 182, 212, 0.15) 0%, transparent 70%)',
      },
      boxShadow: {
        'cyber': '0 0 15px rgba(6, 182, 212, 0.15)',
        'cyber-glow': '0 0 25px rgba(6, 182, 212, 0.35)',
        'cyber-emerald': '0 0 15px rgba(16, 185, 129, 0.25)',
      }
    },
  },
  plugins: [],
}
