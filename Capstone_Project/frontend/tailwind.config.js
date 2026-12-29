/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f9',
          100: '#dce6f2',
          200: '#b9cde5',
          300: '#88abd2',
          400: '#5382ba',
          500: '#30629e',
          600: '#214c82',
          700: '#1a3d69',
          800: '#163256',
          900: '#0f2744',
          950: '#09182b',
        },
        brand: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 14px rgba(15, 39, 68, 0.06)',
        hover: '0 10px 30px rgba(15, 39, 68, 0.12)',
      },
    },
  },
  plugins: [],
};
