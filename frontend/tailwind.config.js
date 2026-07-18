/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0a1440',
          deep: '#0e1a4d',
          blue: '#1230b0',
          sky: '#2f6fed',
          yellow: '#f5d90a',
        },
      },
      backgroundImage: {
        'stadium-gradient':
          'radial-gradient(120% 120% at 50% 0%, #1a2f8f 0%, #0a1440 55%, #060b26 100%)',
      },
    },
  },
  plugins: [],
}
