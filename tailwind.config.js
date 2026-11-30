export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        acento: {
          DEFAULT: '#a855f7',
          claro: '#c084fc',
          escuro: '#8b5cf6',
        },
      },
    },
  },
  plugins: [],
}
