"use client";

import React from "react";
import Link from "next/link";
import { PUBLIC_NAV_ITEMS, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { usePwa } from "@/components/pwa/PwaProvider";

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
  scholarName: string;
  officeAddress: string;
  villageAddress: string;
  phones: string[];
}

export function SiteFooter({
  locale,
  dict,
  scholarName,
  officeAddress,
  villageAddress,
  phones,
}: SiteFooterProps) {
  const { canInstall, promptInstall } = usePwa();

  return (
    <footer className="mt-auto border-t border-[#1D4B38] bg-[#0A2017] text-[#FAF9F6]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          <div className="md:col-span-4 space-y-3">
            <h2 className="font-display text-xl font-semibold text-white">
              {scholarName}
            </h2>
            <p className="text-xs sm:text-sm text-[#D6D3CB] leading-relaxed">
              {dict.footer.summary}
            </p>
            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="rounded-full bg-[#FAF9F6] text-[#0D231A] px-4 py-1.5 text-xs font-medium hover:bg-[#E2DFD7]"
              >
                {dict.site.installApp}
              </button>
            )}
          </div>

          <div className="md:col-span-4">
            <h3 className="text-[11px] uppercase tracking-[0.14em] text-[#B59B6B] font-semibold mb-3.5">
              {dict.footer.directoryHeading}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm">
              {PUBLIC_NAV_ITEMS.map((item) => (
                <li key={item.key}>
                  <Link
                    href={`/${locale}${item.path}`}
                    className="text-[#D6D3CB] hover:text-white transition-colors"
                  >
                    {dict.nav[item.key]}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={`/${locale}/articles`}
                  className="text-[#D6D3CB] hover:text-white transition-colors"
                >
                  {dict.nav.articles}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3 text-xs sm:text-sm">
            <h3 className="text-[11px] uppercase tracking-[0.14em] text-[#B59B6B] font-semibold">
              {dict.footer.contactHeading}
            </h3>
            <p className="text-[#D6D3CB]">{officeAddress}</p>
            <p className="text-[#B8B4AC]">{villageAddress}</p>
            {phones.length > 0 && (
              <div
                className="flex flex-wrap gap-2 pt-1 font-mono-code text-xs"
                dir="ltr"
              >
                {phones.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone}`}
                    className="rounded-full border border-white/20 px-3 py-1 text-[#FAF9F6] hover:border-[#B59B6B]"
                  >
                    {phone}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col items-center text-center gap-3 text-xs text-[#B8B4AC]">
          <p className="text-[#FAF9F6]/90">
            © 2027 {dict.footer.copyrightPrefix}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[#D6D3CB]">
            <span>Code by Ahsan Imam Khan</span>
            <span aria-hidden="true">•</span>
            <a
              href="https://wa.me/919162248786"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#FAF9F6] hover:text-[#D6BF8C] underline underline-offset-4 transition-colors"
              dir="ltr"
            >
              <span>{dict.footer.whatsappLabel}:</span>
              <span className="font-mono-code">9162248786</span>
            </a>
          </div>
          <Link
            href="/admin"
            className="mt-1 rounded-full border border-white/20 px-4 py-1 text-[#FAF9F6] hover:border-[#B59B6B] transition-colors"
          >
            {dict.site.adminPortal}
          </Link>
        </div>
      </div>
    </footer>
  );
}
