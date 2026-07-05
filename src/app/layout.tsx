import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lumière | Modern Luxury Design",
  description: "Redefining modern luxury with exceptional design and craftsmanship. Explore our latest collection.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
