/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
    },
    extend: {
      colors: {
        rose: {
          50: "#FDF5F5",
          100: "#FAE8E9",
          200: "#F4D1D3",
          300: "#EDB0B3",
          400: "#E8B4B8",
          500: "#D98B90",
          600: "#C5656B",
          700: "#A64C52",
          800: "#8A3F44",
          900: "#73373B",
        },
        leaf: {
          50: "#F2F7F2",
          100: "#E2EDE2",
          200: "#C4DBC5",
          300: "#A2C4A3",
          400: "#7BA17C",
          500: "#5E875F",
          600: "#4A6C4B",
          700: "#3D573E",
          800: "#334734",
          900: "#2C3C2D",
        },
        gold: {
          50: "#FBF8EF",
          100: "#F6EFD9",
          200: "#EEDBB2",
          300: "#E4C385",
          400: "#D4AF37",
          500: "#C09A2A",
          600: "#A17B21",
          700: "#81611E",
          800: "#6B501E",
          900: "#5C441E",
        },
        cream: {
          50: "#FDFBF7",
          100: "#FAF7F2",
          200: "#F4EDE1",
          300: "#EBDFCB",
          400: "#DECAA9",
          500: "#CEB083",
        },
      },
      fontFamily: {
        serif: [
          '"Noto Serif SC"',
          '"Source Han Serif SC"',
          '"SimSun"',
          "serif",
        ],
        sans: [
          '"PingFang SC"',
          '"Microsoft YaHei"',
          '"Hiragino Sans GB"',
          "sans-serif",
        ],
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "20px",
        "4xl": "28px",
      },
      boxShadow: {
        soft: "0 4px 24px -8px rgba(166, 76, 82, 0.15)",
        card: "0 8px 32px -12px rgba(166, 76, 82, 0.2)",
        hover: "0 12px 40px -12px rgba(166, 76, 82, 0.3)",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out forwards",
        "slide-up": "slideUp 0.5s ease-out forwards",
        "scale-in": "scaleIn 0.4s ease-out forwards",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};
