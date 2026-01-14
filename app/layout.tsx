import type { Metadata } from "next";
import { Cormorant_Garamond, Montserrat } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Rhosyn German Shepherds - Premium German Shepherd Breeding",
    template: "%s | Rhosyn German Shepherds",
  },
  description:
    "Rhosyn German Shepherds: Professional breeding of champion German Shepherd dogs with comprehensive pedigree database and linebreeding analysis. Explore over 53,000 pedigree records spanning 5+ generations.",
  keywords: [
    "German Shepherd",
    "German Shepherd Dogs",
    "GSD",
    "dog breeding",
    "pedigree",
    "linebreeding",
    "champion bloodlines",
    "Rhosyn",
  ],
  authors: [{ name: "Rhosyn German Shepherds" }],
  creator: "Rhosyn German Shepherds",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://rhosyngsd.com",
    siteName: "Rhosyn German Shepherds",
    title: "Rhosyn German Shepherds - Premium German Shepherd Breeding",
    description:
      "Professional breeding of champion German Shepherd dogs with comprehensive pedigree database.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${cormorant.variable} ${montserrat.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
