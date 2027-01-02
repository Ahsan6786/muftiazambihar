import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    absolute: "Offline Mode | Mufti-Azam-e-Bihar Official Site",
  },
  description:
    "Offline fallback notice for the Progressive Web App of Mufti Muhammad Sanaullah Khan Sanaul Quadri (Mufti-Azam-e-Bihar), Sitamarhi.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-[#0F2F22] text-[#141715] flex items-center justify-center p-6">
      <div className="max-w-lg w-full border border-[#DDD8CD] bg-white p-8 sm:p-12 text-center space-y-5">
        <p className="text-xs uppercase tracking-[0.18em] text-[#8B734B] font-semibold">
          Official Scholarly Archive
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#133827]">
          You Are Currently Offline
        </h1>
        <p className="text-sm text-[#4A524D] leading-relaxed">
          An internet connection is required to browse uncached Fatwas, books, and
          lectures from the archive of Mufti Muhammad Sanaullah Khan Sanaul Quadri.
          Previously visited pages remain available offline.
        </p>
        <div className="pt-2">
          <Link
            href="/en"
            className="inline-block border border-[#133827] bg-[#133827] px-6 py-2.5 text-xs font-medium text-[#F9F7F2] hover:bg-[#0D281B]"
          >
            Retry Archive Home
          </Link>
        </div>
      </div>
    </div>
  );
}

