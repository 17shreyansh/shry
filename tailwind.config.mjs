/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F2F4EF",
        card: "#FFFFFF",
        ink: "#10160F",
        mute: "#535D50",
        line: "#D2D8CB",
        lime: "#BFEA5A",
      },
      fontFamily: {
        sans: ["var(--font-geist)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-bricolage)", "var(--font-geist)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
