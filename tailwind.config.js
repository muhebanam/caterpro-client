/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#1C1A17",
          soft: "#3A352F",
          muted: "#6B6357",
        },
        cream: {
          DEFAULT: "#FBF6EE",
          deep: "#F3EADC",
          card: "#FFFCF6",
        },
        clay: {
          50: "#FBEEE9",
          100: "#F6D9CF",
          300: "#E2A18B",
          500: "#C1502E",
          600: "#A84125",
          700: "#85331D",
        },
        saffron: {
          100: "#FBEBCF",
          300: "#F2CE92",
          500: "#E8A33D",
          600: "#CE8A26",
        },
        olive: {
          100: "#E8EBDD",
          500: "#5B6B4A",
          700: "#42503A",
        },
        plum: {
          100: "#F1E4E8",
          500: "#7A3E52",
          700: "#54303F",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
        arch: "999px 999px 24px 24px",
      },
      boxShadow: {
        soft: "0 18px 40px -24px rgba(28, 26, 23, 0.35)",
        card: "0 1px 0 rgba(28,26,23,0.04), 0 24px 48px -32px rgba(28,26,23,0.4)",
        lift: "0 32px 60px -30px rgba(28, 26, 23, 0.45)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slow-zoom": {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.06)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out both",
        "slow-zoom": "slow-zoom 12s ease-out forwards",
      },
    },
  },
  daisyui: {
    themes: [
      {
        caterpro: {
          primary: "#C1502E",
          "primary-content": "#FBF6EE",
          secondary: "#5B6B4A",
          "secondary-content": "#FBF6EE",
          accent: "#E8A33D",
          "accent-content": "#1C1A17",
          neutral: "#1C1A17",
          "neutral-content": "#FBF6EE",
          "base-100": "#FFFCF6",
          "base-200": "#FBF6EE",
          "base-300": "#F3EADC",
          "base-content": "#1C1A17",
          info: "#7A3E52",
          success: "#5B6B4A",
          warning: "#E8A33D",
          error: "#B3261E",
          "--rounded-box": "1.25rem",
          "--rounded-btn": "0.9rem",
          "--rounded-badge": "9999px",
          "--animation-btn": "0.15s",
          "--btn-focus-scale": "0.98",
        },
      },
    ],
    logs: false,
  },
  plugins: [require("daisyui")],
};
