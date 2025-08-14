import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rádio Habblive - Player externo",
  description: "Player externo com status ao vivo da Rádio Habblive",
  manifest: "/site.webmanifest",
  themeColor: "#016d88",
  icons: [{ rel: "icon", url: "/favicon.ico" }]
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
