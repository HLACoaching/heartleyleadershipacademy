import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Heartley Leadership Academy",
  description: "Coaching for Tomorrow's Leaders",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
