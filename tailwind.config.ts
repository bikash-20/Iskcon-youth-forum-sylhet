import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Sampled cherry-crimson & warm butter-cream palette.
        saffron: {
          50: "#fff8f1",
          100: "#fff3e7",
          200: "#fde2c9",
          300: "#f9c59d",
          400: "#f4976c",
          500: "#df233c",
          600: "#cd0d26",
          700: "#9d0617",
          800: "#7f0510",
          900: "#5e030b",
        },
        maroon: {
          50: "#fff4f5",
          100: "#fde2e6",
          200: "#f9b8c1",
          300: "#f07b8c",
          400: "#df233c",
          500: "#cd0d26",
          600: "#b80a1f",
          700: "#9d0617",
          800: "#7f0510",
          900: "#63040c",
          950: "#470208",
        },
        cream: {
          50: "#fff8f1",
          100: "#fff3e7",
          200: "#f7e2cf",
          300: "#ebccb1",
        },
        ink: {
          900: "#24060a",
          800: "#3d1117",
          700: "#5c2129",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-serif)", "Georgia", "serif"],
        serif: ["var(--font-serif)", "Source Serif 4", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        deva: ["var(--font-deva)", "Tiro Devanagari Sanskrit", "serif"],
      },
      letterSpacing: { tightish: "-0.02em" },
      boxShadow: {
        soft: "0 1px 2px rgba(127,5,16,0.05), 0 12px 30px rgba(127,5,16,0.08)",
        ring: "0 0 0 1px rgba(157,6,23,0.14), 0 16px 36px rgba(127,5,16,0.1)",
      },
      backgroundImage: {
        "paper-grain":
          "radial-gradient(rgba(157,6,23,0.04) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};

export default config;
