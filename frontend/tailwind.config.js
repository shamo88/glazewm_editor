/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#5C82F5',
        'primary-hover': '#4A6DE5',
        secondary: '#404040',
        'secondary-hover': '#4A4A4A',
        danger: '#F87171',
        'danger-hover': '#EF4444',
        background: '#1A1A1A',
        surface: '#242424',
        border: '#333333',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}
