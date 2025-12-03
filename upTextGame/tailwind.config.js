/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 定义一些修仙风格的颜色
        'ink-black': '#1a1a1a',
        'paper-white': '#f4f4f4',
        'jade-green': '#4a7c59',
        'gold-accent': '#c5a059',
      },
      fontFamily: {
        // 之后可以引入毛笔字体
        serif: ['ui-serif', 'Georgia', 'Cambria', "Times New Roman", 'Times', 'serif'],
      }
    },
  },
  plugins: [],
}
