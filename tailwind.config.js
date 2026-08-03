/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FDFBF7',
        'acid-green': '#CCFF00',
        'bubblegum-pink': '#FFB2E6',
        'deep-black': '#111111',
        'neo-yellow': '#FFE600',
        'neo-purple': '#B877FF',
        'neo-cyan': '#00E5FF',
      },
      fontFamily: {
        display: ['Syne', 'Clash Display', 'sans-serif'],
        sans: ['Nunito', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'neo': '4px 4px 0px #111111',
        'neo-sm': '2px 2px 0px #111111',
        'neo-lg': '6px 6px 0px #111111',
        'neo-xl': '8px 8px 0px #111111',
        'neo-pink': '4px 4px 0px #FFB2E6',
        'neo-acid': '4px 4px 0px #CCFF00',
        'neo-white': '4px 4px 0px #FFFFFF',
      },
      borderRadius: {
        'pill': '9999px',
      },
      animation: {
        'spin-slow': 'spin 12s linear infinite',
        'bounce-gentle': 'bounce 2s infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { filter: 'drop-shadow(0 0 15px rgba(204, 255, 0, 0.8))' },
          '50%': { filter: 'drop-shadow(0 0 25px rgba(204, 255, 0, 1))' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      }
    },
  },
  plugins: [],
}
