/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        crema: "#F7F1EA",
        oat: "#EDE3D6",
        foam: "#E2D6C6",
        espresso: "#1F1611",
        roast: "#3A2A20",
        dust: "#7D6F64",
        honey: "#F1C98B",
        caramel: { DEFAULT: "#B86F2E", dark: "#985A22" },
        leaf: "#4E7A4F",
      },
      fontFamily: {
        display: ["'Young Serif'", "Georgia", "serif"],
        sans: ["Outfit", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(31,22,17,.05), 0 16px 34px -18px rgba(31,22,17,.25)",
        lift: "0 30px 60px -25px rgba(31,22,17,.45)",
      },
      keyframes: {
        "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        kenburns: { from: { transform: "scale(1.08)" }, to: { transform: "scale(1)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        steam: { "0%": { transform: "translateY(0) scaleX(1)", opacity: 0 }, "30%": { opacity: 0.7 }, "100%": { transform: "translateY(-24px) scaleX(1.4)", opacity: 0 } },
        pulse2: { "0%,100%": { transform: "scale(1)" }, "50%": { transform: "scale(1.06)" } },
      },
      animation: { "fade-in": "fade-in .4s ease-out both", kenburns: "kenburns 9s ease-out both", float: "float 6s ease-in-out infinite", steam: "steam 2.4s ease-out infinite", pulse2: "pulse2 1.6s ease-in-out infinite" },
    },
  },
  plugins: [],
};
