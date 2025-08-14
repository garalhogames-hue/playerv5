import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        habb: {
          teal: "#016d88",
          mag1: "#9a3c63",
          dpurp: "#451548",
          violet: "#5c2a9b",
          nearblack: "#040104",
          mist: "#dde8ea"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.15)"
      },
      borderRadius: {
        xl2: "1.25rem"
      }
    }
  },
  plugins: []
};
export default config;
