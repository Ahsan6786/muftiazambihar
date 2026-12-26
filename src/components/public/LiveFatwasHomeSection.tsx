"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { formatArchiveDate, pickLocalized } from "@/i18n/utils";
import { apiFetch, IS_CLOUD_API } from "@/lib/aws-api";
import type { FatwaSummaryItem } from "./FatwaArchiveClient";

interface LiveFatwasHomeSectionProps {
  locale: Locale;
  dict: Dictionary;
  initialFatwas: FatwaSummaryItem[];
}

export function LiveFatwasHomeSection({
  locale,
  dict,
  initialFatwas,
}: LiveFatwasHomeSectionProps) {
  const [fatwas, setFatwas] = useState<FatwaSummaryItem[]>(initialFatwas);

  useEffect(() => {
    if (!IS_CLOUD_API) return;
    let active = true;
    apiFetch("/api/fatwas?limit=4")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: FatwaSummaryItem[] } | null) => {
        if (active && data?.items) {
          setFatwas(data.items);
        }
      })
      .catch(() => {
        // retain initial list
      });
    return () => {
      active = false;
    };
  }, []);

  if (fatwas.length === 0) {
    return (
      <div className="border border-[#EAE7E0] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#525B56]">{dict.fatwas.subtitle}</p>
        <Link
          href={`/${locale}/fatwas`}
          className="btn-apple-primary btn-apple-sm shrink-0"
        >
          {dict.site.browseFatwas}
        </Link>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#EAE7E0] border border-[#EAE7E0] bg-white overflow-hidden">
      {fatwas.map((fatwa) => {
        const href = IS_CLOUD_API
          ? `/${locale}/fatwas/view/?slug=${encodeURIComponent(fatwa.slug)}`
          : `/${locale}/fatwas/${fatwa.slug}`;
        return (
          <Link
            key={String(fatwa.id)}
            href={href}
            className="block p-5 hover:bg-[#FAF9F6] transition-colors"
          >
            <div className="flex flex-wrap items-center gap-2.5 text-xs mb-1.5">
              <span className="rounded-full font-mono-code px-2.5 py-0.5 border border-[#0F2F22]/25 text-[#0F2F22] bg-[#EEF4F1]">
                {dict.fatwas.fatwaNoLabel} {fatwa.fatwaNumber}
              </span>
              <span className="text-[#B59B6B] font-semibold uppercase tracking-wider">
                {dict.fatwas.categories[fatwa.category] || fatwa.category}
              </span>
              {fatwa.publishedAt && (
                <span className="text-[#7C847F]">
                  {formatArchiveDate(fatwa.publishedAt, locale)}
                </span>
              )}
            </div>
            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#141715]">
              {pickLocalized(
                fatwa as unknown as Record<string, unknown>,
                "questionTitle",
                locale
              )}
            </h3>
          </Link>
        );
      })}
    </div>
  );
}
