/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/app/**/*.{js,jsx}", "./src/components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f2ecff",
          100: "#e4d9ff",
          400: "#9b6bff",
          500: "#7c3aed",
          600: "#6425d0",
          700: "#4c1d95",
        },
        category: {
          food: "#f97316",
          transport: "#3b82f6",
          entertainment: "#ec4899",
          bills: "#ef4444",
          shopping: "#a855f7",
          health: "#22c55e",
          other: "#64748b",
        },
      },
      fontFamily: {
        display: ["var(--font-poppins)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
