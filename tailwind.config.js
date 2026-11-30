/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        health: {
          primary: "#0F766E",
          "primary-light": "#CCFBF1",
          background: "#F8FAFC",
          surface: "#FFFFFF",
          "text-primary": "#0F172A",
          "text-secondary": "#64748B",
          success: "#16A34A",
          warning: "#D97706",
          danger: "#DC2626",
          border: "#E2E8F0"
        }
      }
    }
  },
  plugins: []
};
