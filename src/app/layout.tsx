import type { Metadata } from "next";
import { Caveat, IBM_Plex_Mono, Manrope, Space_Grotesk } from "next/font/google";
import "@/styles/globals.css";

// Variable faces cover the display and body weights with one Latin file each.
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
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
  title: "Sristi Singh — Creative Developer & Engineer",
  description:
    "Cinematic personal portfolio of Sristi Singh — building experiences at the intersection of technology and creativity.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${manrope.variable} ${plexMono.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen bg-deep-black text-off-white antialiased">
        {children}
      </body>
    </html>
  );
}
