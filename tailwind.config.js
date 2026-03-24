/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Arial', 'Tahoma', 'sans-serif'],
        display: ['Arial', 'Tahoma', 'sans-serif'],
      },
      fontSize: {
        'arabic-lg': '2rem',
        'arabic-xl': '2.5rem',
        'arabic-2xl': '3rem',
      },
      colors: {
        madrasati: {
          mint: '#A8E6CF',
          peach: '#FFDAB9',
          lavender: '#E8D5F2',
          sky: '#A8D8EA',
          coral: '#FF8E72',
          sunshine: '#FFE66D',
          leaf: '#6BCB77',
          berry: '#C44569',
          blush: '#FFB5C5', /* kawaii cheek blush */
        },
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(0,0,0,0.06)',
        'soft-lg': '0 8px 30px rgba(0,0,0,0.08)',
        'kid': '0 8px 0 0 rgba(0,0,0,0.1), 0 12px 24px rgba(0,0,0,0.08)',
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'wiggle': 'wiggle 0.5s ease-in-out',
        'bounce-soft': 'bounceSoft 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(3deg)' },
          '75%': { transform: 'rotate(-3deg)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.03)' },
        },
      },
    },
  },
  plugins: [],
};
