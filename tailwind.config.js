/** @type {import('tailwindcss').Config} */
export default {
  // Class strategy: ThemeContext toggles `dark` on <html>. Dark is the default theme.
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
