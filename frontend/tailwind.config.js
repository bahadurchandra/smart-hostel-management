import colors from 'tailwindcss/colors'

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: { primary: colors.blue[700], secondary: colors.zinc[500], gray: colors.zinc, indigo: colors.blue, purple: colors.blue },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      borderRadius: { DEFAULT: '6px', md: '6px', lg: '8px', xl: '10px', '2xl': '12px' },
      boxShadow: { DEFAULT: '0 1px 2px rgb(0 0 0 / .04)', md: '0 1px 3px rgb(0 0 0 / .06)', lg: '0 8px 24px -8px rgb(0 0 0 / .12)', xl: '0 16px 40px -12px rgb(0 0 0 / .18)' },
    },
  },
  plugins: [],
}