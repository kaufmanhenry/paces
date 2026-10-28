import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

// The suite's faces (SUITE.md in the setlist repo, "Type"): Archivo for body
// and, at 75% width, for headings; IBM Plex Mono for figures.
const archivo = Archivo({ subsets: ["latin"], display: "swap", axes: ["wdth"], variable: "--font-display" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], display: "swap", weight: ["400", "500"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL("https://paces.setlist.run"),
  title: "Paces — pace, time and splits for any distance",
  description:
    "Type a time and a distance, or a pace, and get the rest: pace per mile and kilometer, speed, and every split.",
  // Plain files in public/, like the rest of the suite: the favicon, and the
  // touch icon (the same tile, square, since iOS rounds it).
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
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
  authors: [{ name: "Henry Kaufman" }],
  openGraph: {
    title: "Paces — pace, time and splits for any distance",
    siteName: "setlist.run",
    url: "https://paces.setlist.run",
    images: [{ url: "/og.png?v=1", width: 1200, height: 630, alt: "Paces: pace, time and splits for any distance." }],
    description: "Type a time and a distance, or a pace, and get the rest with every split.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Paces — pace, time and splits for any distance",
    images: ["/og.png?v=1"],
    description: "Type a time and a distance, or a pace, and get the rest with every split.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ec" },
    { media: "(prefers-color-scheme: dark)", color: "#16140f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${archivo.variable} ${plexMono.variable}`}>
      <body className="antialiased font-sans">{children}</body>
    </html>
  );
}
