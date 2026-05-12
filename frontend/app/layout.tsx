import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Short10 — URL Shortener",
  description: "Persingkat link kamu, dapatkan QR Code seketika.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="noise">{children}</body>
    </html>
  );
}