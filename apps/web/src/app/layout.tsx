import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Providers from "../components/providers";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://taqtix.id";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TAQtix — Platform Tiket Event & Konser Indonesia",
    template: "%s | TAQtix",
  },
  description:
    "Temukan dan beli tiket konser, festival, seminar, dan event seru di Indonesia dengan mudah, aman, dan cepat melalui TAQtix.",
  keywords: [
    "tiket konser",
    "tiket event",
    "beli tiket online",
    "event indonesia",
    "taqtix",
    "e-ticket",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "TAQtix",
    title: "TAQtix — Platform Tiket Event & Konser Indonesia",
    description:
      "Temukan dan beli tiket konser, festival, seminar, dan event seru di Indonesia dengan mudah, aman, dan cepat melalui TAQtix.",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "TAQtix — Event Ticketing Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TAQtix — Platform Tiket Event & Konser Indonesia",
    description:
      "Temukan dan beli tiket konser, festival, seminar, dan event seru di Indonesia melalui TAQtix.",
    images: ["/logo.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900 font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
