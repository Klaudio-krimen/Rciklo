import "./holding-hero.css";
import "./globals.css";
import { Inter } from "next/font/google";
import localFont from "next/font/local";

const inter = Inter({ subsets: ["latin"] });
// HERO: copias locales de las fuentes de Coopera Pro; no requieren Google Fonts.
const barlow = localFont({
  src: [
    { path: "./fonts/barlow-300-normal.woff2", weight: "300", style: "normal" },
    { path: "./fonts/barlow-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/barlow-600-normal.woff2", weight: "600", style: "normal" },
  ],
  display: "swap",
  preload: false,
  variable: "--font-hh-texto",
});
const barlowCondensed = localFont({
  src: [
    { path: "./fonts/barlow-condensed-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/barlow-condensed-900-normal.woff2", weight: "900", style: "normal" },
  ],
  display: "swap",
  variable: "--font-hh-display",
});

export const metadata = {
  title: "Reciklo.cl | Engineering & Innovation",
  description: "Plataforma de Trazabilidad REP y ERP dirigida por Marcela Sánchez Leiva.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`js scroll-smooth ${barlow.variable} ${barlowCondensed.variable}`}>
      <body className={`${inter.className} antialiased selection:bg-brand-magenta selection:text-white`}>
        {children}
      </body>
    </html>
  );
}
