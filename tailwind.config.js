/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        graphite: {
          950: "#07090a",
          900: "#0b0e10",
          850: "#0f1316",
          800: "#13171a",
          700: "#1a1f23",
          600: "#242a2f",
          500: "#30373d",
        },
        mist: {
          100: "#f2f4f5",
          200: "#dde2e5",
          300: "#c7cdd2",
          400: "#9aa3a9",
          500: "#737d83",
        },
        teal: {
          muted: "#5fa8a0",
          dim: "#3f7872",
          glow: "#8fd4cb",
        },
        ice: {
          400: "#8fb6c9",
          300: "#aecddb",
          500: "#6c95a8",
        },
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.04)",
        "glass-hover": "0 12px 40px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.07)",
      },
      keyframes: {
        drift1: {
          "0%, 100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(4%, -3%) scale(1.08)" },
        },
        drift2: {
          "0%, 100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(-5%, 4%) scale(1.05)" },
        },
        fogsweep: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(220%)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        drift1: "drift1 22s ease-in-out infinite",
        drift2: "drift2 28s ease-in-out infinite",
        fogsweep: "fogsweep 2.4s cubic-bezier(0.4,0,0.2,1) infinite",
        fadeUp: "fadeUp 0.5s ease-out forwards",
      },
    },
  },
  plugins: [],
};
