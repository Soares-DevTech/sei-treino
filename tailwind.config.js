/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sei: {
          petrol: '#04526B',
          petrolDark: '#033A4D',
          teal: '#0E7490',
          sidebar: '#EFEFEF',
          border: '#D1D5DB',
          headerBlue: '#1B5E8A',
        }
      },
      fontFamily: {
        sans: ['"Inter"', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
