import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Providers } from "@/components/layout/providers";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "CaterPro — Catering packages, booked with clarity",
    template: "%s · CaterPro",
  },
  description:
    "Compare verified catering houses across Bangladesh, see real menus and fixed per-person pricing, request your event and pay only after the service is completed.",
  keywords: [
    "catering Bangladesh",
    "wedding catering Dhaka",
    "corporate catering",
    "catering packages",
    "CaterPro",
  ],
  openGraph: {
    title: "CaterPro — Catering packages, booked with clarity",
    description:
      "Verified catering partners, transparent per-person pricing and a booking flow designed for real events.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="caterpro">
      <body className={`${fraunces.variable} ${manrope.variable} font-sans`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
