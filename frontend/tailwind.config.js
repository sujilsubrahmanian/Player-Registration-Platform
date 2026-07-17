/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0e1a4d',
          blue: '#1230b0',
          yellow: '#f5d90a',
        },
      },
    },
  },
  plugins: [],
}
