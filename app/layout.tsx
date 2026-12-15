import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartDesk — Central de Chamados e Inventário de TI",
  description:
    "Sistema administrativo para abertura e acompanhamento de chamados de suporte, gestão de inventário de TI e indicadores operacionais.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full">
      <body className="min-h-full bg-[#F8F9FB] font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
