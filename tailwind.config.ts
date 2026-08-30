import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1a2438",
        washi: "#f3eee4",
        paper: "#fffdf8",
        persimmon: "#c45c26",
        pine: "#2c5f4e",
        stamp: "#9b2d2d",
      },
      fontFamily: {
        vt: ["var(--font-vt323)", "ui-monospace", "monospace"],
        display: ["var(--font-vt323)", "ui-monospace", "monospace"],
        serif: ["var(--font-vt323)", "ui-monospace", "monospace"],
        sans: ["var(--font-vt323)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
