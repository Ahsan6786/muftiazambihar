"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FATWA_CATEGORIES, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { formatArchiveDate, pickLocalized } from "@/i18n/utils";
import { apiFetch, IS_CLOUD_API } from "@/lib/aws-api";
import { EmptyArchiveState } from "./EmptyArchiveState";

export interface FatwaSummaryItem {
  id: string | number;
  fatwaNumber: string;
  slug: string;
  category: string;
  questionTitleEn: string;
  questionTitleUr: string;
  questionTitleHi: string;
  questionEn: string;
  questionUr: string;
  questionHi: string;
  pdfUrl: string;
  featured: boolean;
  publishedAt: string | Date | null;
}

interface FatwaArchiveClientProps {
  locale: Locale;
  dict: Dictionary;
  initialFatwas: FatwaSummaryItem[];
  initialQuery: string;
  initialCategory: string;
  initialNumber: string;
}

export function FatwaArchiveClient({
  locale,
  dict,
  initialFatwas,
  initialQuery,
  initialCategory,
  initialNumber,
}: FatwaArchiveClientProps) {
  const [allItems, setAllItems] = useState<FatwaSummaryItem[]>(initialFatwas);
  const [q, setQ] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory || "all");
  const [fatwaNumber, setFatwaNumber] = useState(initialNumber);

  useEffect(() => {
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      if (typeof window !== "undefined") {
        const sp = new URLSearchParams(window.location.search);
        const qParam = sp.get("q");
        const catParam = sp.get("category");
        const numParam = sp.get("number");
        if (qParam !== null) setQ(qParam);
        if (catParam !== null) setCategory(catParam || "all");
        if (numParam !== null) setFatwaNumber(numParam);
      }
      if (!IS_CLOUD_API) return;
      try {
        const res = await apiFetch("/api/fatwas");
        if (!res.ok) return;
        const data = (await res.json()) as { items?: FatwaSummaryItem[] };
        if (active && data?.items) {
          setAllItems(data.items);
        }
      } catch {
        // fallback to pre-rendered items
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const filteredFatwas = useMemo(() => {
    const qLower = q.trim().toLowerCase();
    const numLower = fatwaNumber.trim().toLowerCase();
    return allItems.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (numLower && !item.fatwaNumber.toLowerCase().includes(numLower)) {
        return false;
      }
      if (qLower) {
        const hay = [
          item.fatwaNumber,
          item.questionTitleEn,
          item.questionTitleUr,
          item.questionTitleHi,
          item.questionEn,
          item.questionUr,
          item.questionHi,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [allItems, q, category, fatwaNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const handleReset = () => {
    setQ("");
    setCategory("all");
    setFatwaNumber("");
  };

  const getDetailHref = (slug: string) =>
    IS_CLOUD_API
      ? `/${locale}/fatwas/view/?slug=${encodeURIComponent(slug)}`
      : `/${locale}/fatwas/${slug}`;

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="border border-[#E5E0D5] bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-6">
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={dict.fatwas.searchPlaceholder}
              className="w-full rounded-full border border-[#DDD8CD] bg-[#F9F7F2] px-4 py-2.5 text-base sm:text-sm text-[#1C1F1D] focus:border-[#133827] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <input
              type="text"
              value={fatwaNumber}
              onChange={(e) => setFatwaNumber(e.target.value)}
              placeholder={dict.fatwas.fatwaNumberPlaceholder}
              className="w-full rounded-full border border-[#DDD8CD] bg-[#F9F7F2] px-4 py-2.5 text-base sm:text-sm text-[#1C1F1D] focus:border-[#133827] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex gap-2">
            <button type="submit" className="btn-apple-primary flex-1">
              {dict.fatwas.filterButton}
            </button>
            {(q || fatwaNumber || category !== "all") && (
              <button
                type="button"
                onClick={handleReset}
                className="btn-apple-secondary btn-apple-sm"
              >
                {dict.fatwas.resetButton}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-3 border-t border-[#EAE5DA]">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
              category === "all"
                ? "border-[#133827] bg-[#133827] text-[#F9F7F2]"
                : "border-[#DDD8CD] bg-[#F9F7F2] text-[#4A524D] hover:border-[#133827]"
            }`}
          >
            {dict.fatwas.allCategories}
          </button>
          {FATWA_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                  active
                    ? "border-[#133827] bg-[#133827] text-[#F9F7F2]"
                    : "border-[#DDD8CD] bg-[#F9F7F2] text-[#4A524D] hover:border-[#133827]"
                }`}
              >
                {dict.fatwas.categories[cat] || cat}
              </button>
            );
          })}
        </div>
      </form>

      {filteredFatwas.length === 0 ? (
        <EmptyArchiveState
          title={dict.fatwas.noFatwasTitle}
          description={dict.fatwas.noFatwasDesc}
        />
      ) : (
        <div className="divide-y divide-[#EAE5DA] border border-[#E5E0D5] bg-white overflow-hidden">
          {filteredFatwas.map((item) => {
            const title = pickLocalized(
              item as unknown as Record<string, unknown>,
              "questionTitle",
              locale
            );
            const categoryLabel =
              dict.fatwas.categories[item.category] || item.category;
            const dateStr = formatArchiveDate(item.publishedAt, locale);

            return (
              <article
                key={String(item.id)}
                className="p-6 hover:bg-[#F9F7F2] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="rounded-full font-mono-code font-medium px-3 py-0.5 border border-[#133827]/30 text-[#133827] bg-[#EBF1EE]">
                      {dict.fatwas.fatwaNoLabel} {item.fatwaNumber}
                    </span>
                    <span className="text-[#8B734B] font-semibold uppercase tracking-wider">
                      {categoryLabel}
                    </span>
                    {dateStr && (
                      <span className="text-[#6C746E]">{dateStr}</span>
                    )}
                    {item.pdfUrl && (
                      <span className="text-[#4A524D] font-medium">
                        {dict.fatwas.pdfLabel}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1C1F1D]">
                    <Link
                      href={getDetailHref(item.slug)}
                      className="hover:text-[#133827] transition-colors"
                    >
                      {title}
                    </Link>
                  </h2>
                </div>

                <Link
                  href={getDetailHref(item.slug)}
                  className="btn-apple-secondary btn-apple-sm shrink-0"
                >
                  {dict.site.readMore}
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
