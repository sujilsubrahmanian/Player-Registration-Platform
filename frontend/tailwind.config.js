/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          ink: '#0F1E17',      // near-black, headers / hero surfaces
          forest: '#163324',    // primary dark surface
          pine: '#1F4A34',      // secondary dark
          turf: '#2E7D53',      // primary action / accent green
          turfLight: '#48A374', // hover state
          gold: '#C79A3B',      // accent / highlights, used sparingly
          paper: '#F7F5EF',     // app background (warm off-white, not stark blue/white)
          line: '#E4E0D4',      // hairline borders on paper
          slate: '#4B564F',     // body text on paper
          rose: '#B3432E',      // errors
        },
      },
      backgroundImage: {
        'pitch-gradient':
          'radial-gradient(130% 100% at 50% -10%, #234B34 0%, #163324 55%, #0F1E17 100%)',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 30, 23, 0.06), 0 8px 24px -12px rgba(15, 30, 23, 0.18)',
      },
    },
  },
  plugins: [],
}
