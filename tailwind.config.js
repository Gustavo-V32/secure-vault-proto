/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canaaBlue: '#0052A4',
        canaaGreen: '#00A66B'
      },
      borderRadius: {
        '2xl': '1rem'
      }
    }
  },
  plugins: []
}