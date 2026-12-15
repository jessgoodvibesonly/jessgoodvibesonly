import LanguageMenu from "./language-menu";
import Script from "next/script";
import { googleTagInit, googleTagSrc } from "./google-tag";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EARTH SCHOOL | Rev. Dr. Jessica Simmonds",
  description:
    "Explore EARTH SCHOOL, the original narrative game and immersive world created by Rev. Dr. Jessica Simmonds.",
  icons: {
    icon: "/peace-iridescent.svg",
    shortcut: "/peace-iridescent.svg",
    apple: "/peace-iridescent.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <Script id="jess-google-tag-init" strategy="beforeInteractive">{googleTagInit}</Script>
        <Script id="jess-google-tag" src={googleTagSrc} strategy="afterInteractive" />
      </head>
      <body><LanguageMenu />{children}<Script id="jess-booking-tracking" src="/booking-tracking.js" strategy="afterInteractive" /></body>
    </html>
  );
}
