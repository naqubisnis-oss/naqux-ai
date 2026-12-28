import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NAQUX",
  description: "NAQUX — ruang percakapan dan produktivitas untuk berpikir, berkarya, dan menyelesaikan pekerjaan." ,
  icons: { icon: "/1000163539.png", apple: "/1000163539.png" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}