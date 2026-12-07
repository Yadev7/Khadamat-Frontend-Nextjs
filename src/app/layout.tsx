import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: {
    default: "Khadamat — Local services across Morocco",
    template: "%s | Khadamat",
  },
  description:
    "Discover local service professionals across Morocco by service, city and neighborhood. Compare profiles and contact professionals directly.",
  applicationName: "Khadamat",
  keywords: [
    "Khadamat",
    "local services Morocco",
    "professionals Morocco",
    "plumber",
    "electrician",
    "cleaning",
    "handyman",
  ],
  openGraph: {
    title: "Khadamat — Local services across Morocco",
    description:
      "Discover local service professionals across Morocco and contact them directly.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className="hide-scrollbar"
    >
      <body
        suppressHydrationWarning
        className="hide-scrollbar min-h-screen bg-canvas font-sans text-ink transition-colors duration-300 dark:bg-[#0e0b14] dark:text-white"
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
