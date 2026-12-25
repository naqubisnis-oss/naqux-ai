import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NAQUX AI",
  description: "Your unified AI workspace."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}