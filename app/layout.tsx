import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Дом за 30 секунд — ИИ визуализация дома на вашем участке",
  description:
    "Загрузите фото участка и через 20 секунд увидите готовый дом мечты в вашем стиле. Барнхаус, скандинавский, А-фрейм и другие.",
  openGraph: {
    title: "Дом за 30 секунд",
    description: "ИИ строит дом мечты на вашем участке за 20 секунд",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0f0f0f",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="bg-bg min-h-screen antialiased">{children}</body>
    </html>
  );
}
