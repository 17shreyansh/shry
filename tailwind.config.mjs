/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#08090B", paper: "#F5F5F0",
        card: "#FFFFFF",
        ink: "#08090B",
        mute: "#575A52",
        line: "#DBDBD1",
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
