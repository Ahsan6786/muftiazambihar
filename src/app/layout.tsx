import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Source_Sans_3,
  Noto_Nastaliq_Urdu,
  Noto_Naskh_Arabic,
  Noto_Serif_Devanagari,
  Noto_Sans_Devanagari,
  JetBrains_Mono,
} from "next/font/google";
import { DEFAULT_LOCALE, getDirection } from "@/i18n/config";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { PwaProvider } from "@/components/pwa/PwaProvider";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif-en",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-en",
  display: "swap",
});

const notoNastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-urdu-display",
  display: "swap",
});

const notoNaskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-urdu-body",
  display: "swap",
});

const notoSerifHi = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif-hi",
  display: "swap",
});

const notoSansHi = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-hi",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://muftiazambihar.online"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mufti Sanaullah Khan — Mufti-Azam-e-Bihar | Official Site",
    template: "%s",
  },
  description:
    "Official archive of Maulana Mufti Muhammad Sanaullah Khan Sanaul Quadri (Mufti-Azam-e-Bihar), Sitamarhi, Bihar: Fatwas since 1982, books & biography.",
  applicationName: "Mufti-Azam-e-Bihar",
  keywords: [
    "Mufti Muhammad Sanaullah Khan Sanaul Quadri",
    "Maulana Sanaullah Khan Bihar",
    "Mufti-Azam-e-Bihar",
    "Sitamarhi Bihar",
    "Fatwa Archive",
  ],
  openGraph: {
    type: "website",
    siteName: "Mufti-Azam-e-Bihar",
    locale: "en_IN",
    url: `${SITE_URL}/en/`,
    title: "Mufti Sanaullah Khan — Mufti-Azam-e-Bihar | Official Site",
    description:
      "Official archive of Maulana Mufti Muhammad Sanaullah Khan Sanaul Quadri (Mufti-Azam-e-Bihar), Sitamarhi, Bihar: Fatwas since 1982, books & biography.",
    images: [
      {
        url: `${SITE_URL}/media/profile.webp`,
        width: 1200,
        height: 630,
        alt: "Mufti Muhammad Sanaullah Khan Sanaul Quadri — Mufti-Azam-e-Bihar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mufti Sanaullah Khan — Mufti-Azam-e-Bihar | Official Site",
    description:
      "Official archive of Maulana Mufti Muhammad Sanaullah Khan Sanaul Quadri (Mufti-Azam-e-Bihar), Sitamarhi, Bihar: Fatwas since 1982, books & biography.",
    images: [`${SITE_URL}/media/profile.webp`],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Mufti-Azam-e-Bihar",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GSC_VERIFICATION,
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: "#0F2F22",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = DEFAULT_LOCALE;
  const dir = getDirection(locale);

  const fontVars = [
    cormorant.variable,
    sourceSans.variable,
    notoNastaliq.variable,
    notoNaskh.variable,
    notoSerifHi.variable,
    notoSansHi.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return (
    <html lang={locale} dir={dir} className={`${fontVars} h-full`}>
      <body className="min-h-full flex flex-col bg-[#0F2F22] text-[#FAF9F6]">
        <PwaProvider>
          <ToastProvider>{children}</ToastProvider>
        </PwaProvider>
      </body>
    </html>
  );
}
