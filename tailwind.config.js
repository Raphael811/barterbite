/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff2ef',
          100: '#ffe1d9',
          200: '#ffc3b3',
          300: '#ff9c82',
          400: '#ff6f4d',
          500: '#ff4d2d',
          600: '#ed2f0c',
          700: '#c42108',
          800: '#9c1d0b',
          900: '#7d1c0f',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 24, 40, 0.06), 0 1px 3px rgba(16, 24, 40, 0.1)',
      },
    },
  },
  plugins: [],
};
