import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        clinical: {
          ink: "#18212F",
          muted: "#5E6877",
          line: "#D9E1EA",
          canvas: "#F6F8FB",
          panel: "#FFFFFF",
          teal: "#0F766E",
          blue: "#2563EB",
          red: "#B42318",
          amber: "#B45309"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(24, 33, 47, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
