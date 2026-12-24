/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0A0A0A',
        charcoal: '#141414',
        'charcoal-light': '#1C1C1C',
        bone: '#F5F5F5',
        steel: '#C0C0C0',
        accent: '#2B6A8F',
        crimson: '#9B0000',
      },
      fontFamily: {
        heading: ['Anton', 'Bebas Neue', 'Impact', 'sans-serif'],
        script: ['Great Vibes', 'cursive'],
        body: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      backgroundImage: {
        chrome: 'linear-gradient(135deg, #8A8A8A, #E5E5E5, #8A8A8A)',
        'chrome-bright': 'linear-gradient(135deg, #A8A8A8, #FFFFFF, #A8A8A8)',
      },
      boxShadow: {
        'silver-glow': '0 0 22px rgba(192, 192, 192, 0.14)',
        'silver-glow-strong': '0 0 32px rgba(229, 229, 229, 0.24)',
        'accent-glow': '0 0 18px rgba(43, 106, 143, 0.35)',
      },
    },
  },
  plugins: [],
};
