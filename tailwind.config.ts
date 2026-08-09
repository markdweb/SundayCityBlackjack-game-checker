import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
    },
    extend: {
      colors: {
        felt: {
          950: "#061410",
          900: "#0a1f18",
          800: "#0f3d2e",
          700: "#155843",
          600: "#1c7359",
        },
        ink: {
          950: "#05070a",
          900: "#0b0f14",
          800: "#11161d",
          700: "#171d26",
          600: "#212936",
        },
        gold: {
          400: "#f7d774",
          500: "#f2c14e",
          600: "#d9a52c",
        },
        cyan: {
          400: "#6bf1f1",
          500: "#39e6e6",
          600: "#1fbdbd",
        },
        crimson: {
          400: "#ff6b81",
          500: "#e1445c",
          600: "#b82f45",
        },
      },
      fontFamily: {
        display: [
          "Rajdhani",
          "Oswald",
          "Segoe UI",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        body: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      boxShadow: {
        "neon-gold": "0 0 8px rgba(242,193,78,0.55), 0 0 24px rgba(242,193,78,0.25)",
        "neon-cyan": "0 0 8px rgba(57,230,230,0.55), 0 0 24px rgba(57,230,230,0.25)",
        "neon-crimson": "0 0 8px rgba(225,68,92,0.55), 0 0 24px rgba(225,68,92,0.25)",
        "card": "0 2px 6px rgba(0,0,0,0.4), 0 8px 20px rgba(0,0,0,0.35)",
      },
      keyframes: {
        "deal-in": {
          "0%": { opacity: "0", transform: "translate(-160px,-220px) rotate(-25deg) scale(0.6)" },
          "100%": { opacity: "1", transform: "translate(0,0) rotate(0deg) scale(1)" },
        },
        "chip-toss": {
          "0%": { opacity: "0", transform: "translateY(40px) scale(0.4)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "pulse-glow": {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "deal-in": "deal-in 0.45s cubic-bezier(0.16,1,0.3,1) both",
        "chip-toss": "chip-toss 0.35s cubic-bezier(0.16,1,0.3,1) both",
        "pulse-glow": "pulse-glow 1.6s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
