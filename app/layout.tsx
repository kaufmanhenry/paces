import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pace Calculator | Running Pace Converter",
  description:
    "Calculate your running pace, convert between miles and kilometers, and plan your race times. Free online pace calculator for runners.",
  keywords: [
    "pace calculator",
    "running pace",
    "pace converter",
    "5K pace",
    "10K pace",
    "marathon pace",
    "half marathon pace",
    "running speed",
    "km to mile pace",
    "mile to km pace",
  ],
  authors: [{ name: "Paces" }],
  openGraph: {
    title: "Pace Calculator | Running Pace Converter",
    description:
      "Calculate your running pace, convert between miles and kilometers, and plan your race times.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Pace Calculator | Running Pace Converter",
    description:
      "Calculate your running pace, convert between miles and kilometers, and plan your race times.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
