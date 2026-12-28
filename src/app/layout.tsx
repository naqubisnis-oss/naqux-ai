import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NAQUX AI",
  description: "NAQUX AI — ruang kerja AI untuk berpikir, berkarya, dan menyelesaikan pekerjaan." ,
  icons: { icon: "/naqux-app-icon.svg", apple: "/naqux-app-icon.svg" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}