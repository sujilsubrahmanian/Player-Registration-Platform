/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0b1637',     // headers, gradient, dark text
          royal: '#1d3a8f',    // links, focus rings, secondary accents
          royalDark: '#12245c',
          gold: '#c98f1f',     // primary call-to-action buttons (trophy/premium accent)
          goldDark: '#a8741a',
          cream: '#f7f5f0',    // warm neutral page background, instead of cold gray
        },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #0b1637 0%, #1d3a8f 55%, #12245c 100%)',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
