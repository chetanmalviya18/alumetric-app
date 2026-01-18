/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Exact colors from your HTML
        primary: "#2b3d4f", // Gunmetal Blue
        bg: "#ffffff",
        surface: "#f8fafc", // Slate 50
        success: "#4CAF50", // Green
        danger: "#ef4444", // Red
      },
      fontFamily: {
        sans: ["Manrope_400Regular"],
        medium: ["Manrope_500Medium"],
        bold: ["Manrope_700Bold"],
        extrabold: ["Manrope_800ExtraBold"],
      },
    },
  },
  plugins: [],
};
