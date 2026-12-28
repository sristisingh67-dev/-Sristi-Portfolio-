import { profile } from "@/data/profile";
import type { Metadata } from "next";
import { Caveat, IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";
import "@/styles/globals.css";

// Variable faces cover the display and body weights with one file each.
const clashDisplay = localFont({
  src: "./fonts/ClashDisplay-Variable.woff2",
  weight: "500 700",
  variable: "--font-clash-display",
  display: "swap",
});

const generalSans = localFont({
  src: "./fonts/GeneralSans-Variable.woff2",
  weight: "400 600",
  variable: "--font-general-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${profile.name} | Electrical & Computer Engineering Student`,
  description:
    `Explore ${profile.name}’s React projects, engineering coursework at Thapar, machine learning studies and enterprise networking internship at NHPC.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${clashDisplay.variable} ${generalSans.variable} ${plexMono.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen bg-deep-black text-off-white antialiased">
        {children}
      </body>
    </html>
  );
}
