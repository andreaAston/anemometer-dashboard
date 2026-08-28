import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { AutoSync } from "@/components/AutoSync";
import HideSingleLetterBadges from "../components/HideSingleLetterBadges";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MUBAS Anemometer — Wind Monitoring Dashboard",
  description:
    "Self-powered, energy-aware wind speed monitoring for MUBAS, Malawi.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} h-full`}>
      <body className="min-h-full font-[family-name:var(--font-body)] antialiased">
        {children}
        <AutoSync />
        <HideSingleLetterBadges />
      </body>
    </html>
  );
}
