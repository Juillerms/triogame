import type { Metadata } from "next";
import { Bebas_Neue } from "next/font/google";
import "./globals.css";

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "TRIO - Jogo de Cartas",
  description: "TRIO: memória, dedução e instinto. Forme trios e vença!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={bebas.variable}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
