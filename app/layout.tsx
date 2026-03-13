import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Reciklo.cl | Engineering & Innovation",
  description: "Plataforma de Trazabilidad REP y ERP dirigida por Marcela Sánchez Leiva.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="scroll-smooth">
      <body className={`${inter.className} antialiased selection:bg-brand-magenta selection:text-white`}>
        {children}
      </body>
    </html>
  );
}