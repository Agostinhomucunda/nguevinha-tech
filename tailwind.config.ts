import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#7024D6", dark: "#32105F", deep: "#241047", soft: "#F1EAFE" },
        gold: { DEFAULT: "#F4B900", hover: "#DDA600" },
        page: "#F8F6FC",
        ink: "#251A35",
        muted: "#766C82",
        line: "#E7E0F0",
        ok: "#16866A",
        bad: "#C43B43",
      },
      borderRadius: { card: "16px", btn: "12px" },
      boxShadow: { card: "0 1px 2px rgba(36,16,71,.05), 0 6px 20px rgba(36,16,71,.06)" },
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Arial", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
