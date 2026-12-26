"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function RootRedirectPage() {
  useEffect(() => {
    window.location.replace("/en/");
  }, []);

  return (
    <div className="min-h-screen bg-[#0F2F22] text-[#FAF9F6] flex items-center justify-center p-6 text-sm">
      <meta httpEquiv="refresh" content="0;url=/en/" />
      <Link href="/en/" className="underline underline-offset-4">
        Opening Mufti-Azam-e-Bihar Website...
      </Link>
    </div>
  );
}
