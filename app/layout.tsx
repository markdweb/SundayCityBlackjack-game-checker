import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sunday City Style Blackjack — Practice Table",
  description:
    "An independent Blackjack practice and simulation game with casino-style neon UI. Not affiliated with, and does not automate, any real-money gambling platform.",
};

export const viewport: Viewport = {
  themeColor: "#0b0f14",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-body bg-ink-950 text-white antialiased">{children}</body>
    </html>
  );
}
