import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/features/**/*.{ts,tsx}",
    "./src/shared/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#00B074",
          foreground: "#FFFFFF",
          soft: "#E7F7F1",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F3F2F7",
        },
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        card: "0 8px 28px -8px rgba(15, 23, 42, 0.08), 0 2px 10px -2px rgba(15, 23, 42, 0.04)",
        "card-hover":
          "0 22px 48px -12px rgba(0, 176, 116, 0.28), 0 10px 24px -6px rgba(15, 23, 42, 0.12)",
        aura: "0 12px 36px -6px rgba(0, 176, 116, 0.58)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(22px) scale(0.97)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "card-pop": {
          "0%": { opacity: "0", transform: "translateY(20px) scale(0.94)" },
          "70%": { opacity: "1", transform: "translateY(-3px) scale(1.01)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "aura-float": {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate3d(46px, -36px, 0) scale(1.14)" },
          "66%": { transform: "translate3d(-28px, 26px, 0) scale(0.94)" },
        },
        "aura-float-reverse": {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate3d(-48px, 32px, 0) scale(1.12)" },
          "66%": { transform: "translate3d(34px, -24px, 0) scale(0.95)" },
        },
        "aura-pulse": {
          "0%, 100%": { opacity: "0.75", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.08)" },
        },
        "float-bob": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-4px)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-120%) skewX(-18deg)" },
          "100%": { transform: "translateX(240%) skewX(-18deg)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.55s cubic-bezier(0.16, 1, 0.3, 1) both",
        "card-pop": "card-pop 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "aura-float": "aura-float 7.5s ease-in-out infinite",
        "aura-float-reverse": "aura-float-reverse 9.5s ease-in-out infinite",
        "aura-pulse": "aura-pulse 3s ease-in-out infinite",
        "float-bob": "float-bob 3.6s ease-in-out infinite",
        shimmer: "shimmer 3.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
