import type { Config } from "tailwindcss";

const config: Config = {
  // Turbopack escanea estas rutas para inyectar los colores magenta y cian
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          magenta: "#D400FF",
          cyan: "#00F2FF",
          dark: "#0A0A0A",
        },
      },
      // Animaciones Web 3.0 para que el sitio se sienta "vivo"
      animation: {
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
export default config;