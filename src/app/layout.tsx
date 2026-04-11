import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GreenSite — PUC for Construction Sites",
  description: "Monitor, guide, and certify construction sites based on dust pollution levels. Real-time AQI monitoring, compliance tracking, and green certification platform.",
  keywords: "construction, pollution, AQI, dust control, green certification, environmental compliance",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
