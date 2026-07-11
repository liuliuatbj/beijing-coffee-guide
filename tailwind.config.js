/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        notion: {
          bg: '#FAFAFA',
          card: '#FFFFFF',
          text: '#1A1A1A',
          muted: '#8C8C8C',
          border: '#F2F2F2',
          accent: '#FF2442',
        },
        'red-accent': '#FF2442',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'PingFang SC',
          'Microsoft YaHei',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
