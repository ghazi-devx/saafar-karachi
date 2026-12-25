/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#12382e',
        leaf: '#237653',
        lime: '#d8f27a',
        sand: '#f6f5ef',
        amber: '#f4b544',
        ink: '#172721',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 18px 50px rgba(18, 56, 46, 0.08)',
      },
    },
  },
  plugins: [],
}
