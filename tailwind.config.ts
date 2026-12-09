import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        kertas: "#FAF8F3",
        tinta: "#1C2430",
        sekunder: "#4A5568",
        biruSekolah: "#1B365D",
        aksenRak: "#9A3B14"
      }
    }
  },
  plugins: []
};

export default config;
