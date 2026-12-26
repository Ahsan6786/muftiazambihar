"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { formatArchiveDate, pickLocalized } from "@/i18n/utils";
import { apiFetch } from "@/lib/aws-api";
import { FatwaDetailClient } from "./FatwaDetailClient";

interface FatwaRecord {
  fatwaNumber: string;
  category: string;
  questionTitleEn: string;
  questionTitleUr: string;
  questionTitleHi: string;
  questionEn: string;
  questionUr: string;
  questionHi: string;
  answerEn: string;
  answerUr: string;
  answerHi: string;
  arabicReferences: string;
  pdfUrl: string;
  publishedAt: string | null;
}

export function FatwaViewClient({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const [fatwa, setFatwa] = useState<FatwaRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const slug = new URLSearchParams(window.location.search).get("slug") || "";
        if (!slug) return;
        const res = await apiFetch(`/api/fatwas/${encodeURIComponent(slug)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { item?: FatwaRecord };
        if (active) setFatwa(data?.item ?? null);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16 text-sm text-[#D2DDD7]">
        {dict.common.loading}
      </div>
    );
  }

  if (!fatwa) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16 space-y-4">
        <Link href={`/${locale}/fatwas`} className="btn-apple-on-dark btn-apple-sm">
          {dict.site.backToList}
        </Link>
        <div className="border border-[#E5E0D5] bg-white p-8 text-center text-[#141715]">
          {dict.fatwas.noFatwasTitle}
        </div>
      </div>
    );
  }

  const categoryLabel =
    dict.fatwas.categories[fatwa.category] || fatwa.category;
  const dateStr = formatArchiveDate(fatwa.publishedAt, locale);

  return (
    <div>
      <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-4">
          <Link
            href={`/${locale}/fatwas`}
            className="no-print btn-apple-on-dark btn-apple-sm"
          >
            {dict.site.backToList}
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-xs pt-2">
            <span className="rounded-full font-mono-code font-semibold px-3 py-1 bg-[#FAF9F6] text-[#0F2F22]">
              {dict.fatwas.fatwaNoLabel} {fatwa.fatwaNumber}
            </span>
            <span className="text-[#D6BF8C] font-semibold uppercase tracking-wider">
              {categoryLabel}
            </span>
            {dateStr && (
              <span className="text-[#D2DDD7]">
                {dict.fatwas.publishedOn}: {dateStr}
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#FAF9F6]">
            {pickLocalized(
              fatwa as unknown as Record<string, unknown>,
              "questionTitle",
              locale
            )}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
        <FatwaDetailClient initialLocale={locale} dict={dict} fatwa={fatwa} />
      </div>
    </div>
  );
}
