/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B0F14',
          light: '#17202A',
          dark: '#050708',
        },
        royal: {
          DEFAULT: '#1769FF',
          hover: '#0F56D9',
          light: '#EBF2FF',
        },
        surface: '#F4F7FC',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(16, 42, 86, 0.06)',
        'card-hover': '0 10px 30px -4px rgba(23, 105, 255, 0.12)',
      },
    },
  },
  plugins: [],
};
