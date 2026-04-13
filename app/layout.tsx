import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Heartley Leadership Academy",
  description: "Coaching for Tomorrow's Leaders — and executive search vetting tools.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 antialiased">{children}</body>
    </html>
  );
}
