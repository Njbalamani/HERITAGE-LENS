/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#F7F3EA",
        paper: "#FBF8F2",
        charcoal: "#1F1D1A",
        stone: "#6E685F",
        gold: "#B89A5B",
        goldDark: "#8C7442",
        line: "#E6DED0",
        moss: "#5E6B5A",
        danger: "#A14A3A",
      },
      fontFamily: {
        serif: ["'Source Serif 4'", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 30px rgba(31,29,26,0.06)",
      }
    },
  },
  plugins: [],
}
