/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Old Twitter-like colors
        'twitter-blue': '#1da1f2',
        'twitter-dark-blue': '#1991da',
        'twitter-light-blue': '#71c9f8',
        'twitter-black': '#14171a',
        'twitter-dark-gray': '#657786',
        'twitter-light-gray': '#aab8c2',
        'twitter-extra-light-gray': '#e1e8ed',
        'twitter-white': '#f5f8fa',
      },
      fontFamily: {
        'twitter': ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}