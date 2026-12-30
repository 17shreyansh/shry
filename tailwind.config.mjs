/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#04060A", paper: "#F2F4F8",
        card: "#FFFFFF",
        ink: "#080B14",
        mute: "#525A6C",
        line: "#D5DAE5",
        lime: "#BFEA5A",
      },
      fontFamily: {
        sans: ["var(--font-geist)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-funnel)", "var(--font-geist)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
