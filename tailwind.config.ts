import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111111",
        washi: "#ffffff",
        paper: "#ffffff",
        persimmon: "#BC002D",
        pine: "#BC002D",
        stamp: "#BC002D",
        flag: "#BC002D",
      },
      fontFamily: {
        display: ["var(--font-bebas)", "Impact", "sans-serif"],
        serif: ["Avenir Next", "Hiragino Sans", "Helvetica Neue", "sans-serif"],
        sans: ["Avenir Next", "Hiragino Sans", "Helvetica Neue", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
