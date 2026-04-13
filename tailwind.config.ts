import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f4ff",
          100: "#e0e9ff",
          500: "#3b5fc0",
          600: "#2d4fa8",
          700: "#1e3a8a",
          800: "#172d6b",
          900: "#0f1e4a",
        },
      },
    },
  },
  plugins: [],
};

export default config;
