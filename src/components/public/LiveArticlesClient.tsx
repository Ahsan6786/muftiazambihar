"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { formatArchiveDate, pickLocalized } from "@/i18n/utils";
import { apiFetch, IS_CLOUD_API } from "@/lib/aws-api";
import { EmptyArchiveState } from "./EmptyArchiveState";

export interface ArticleSummaryItem {
  id: string | number;
  slug: string;
  category?: string;
  title?: string;
  titleEn?: string;
  titleUr?: string;
  titleHi?: string;
  description?: string;
  excerptEn?: string;
  excerptUr?: string;
  excerptHi?: string;
  featuredImage?: string;
  coverImageUrl?: string;
  publishedAt: string | Date | null;
}

interface LiveArticlesClientProps {
  locale: Locale;
  dict: Dictionary;
  initialArticles: ArticleSummaryItem[];
}

export function LiveArticlesClient({
  locale,
  dict,
  initialArticles,
}: LiveArticlesClientProps) {
  const [items, setItems] = useState<ArticleSummaryItem[]>(initialArticles);

  useEffect(() => {
    if (!IS_CLOUD_API) return;
    let active = true;
    apiFetch("/api/articles")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: ArticleSummaryItem[] } | null) => {
        if (active && data?.items) {
          setItems(data.items);
        }
      })
      .catch(() => {
        // retain initial list
      });
    return () => {
      active = false;
    };
  }, []);

  if (items.length === 0) {
    return (
      <EmptyArchiveState
        title={dict.articles.emptyTitle}
        description={dict.articles.emptyDesc}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((article) => {
        const title =
          article.title ||
          pickLocalized(
            article as unknown as Record<string, unknown>,
            "title",
            locale
          );
        const excerpt =
          article.description ||
          pickLocalized(
            article as unknown as Record<string, unknown>,
            "excerpt",
            locale
          );
        const img = article.featuredImage || article.coverImageUrl || "";
        const href = IS_CLOUD_API
          ? `/${locale}/articles/view/?slug=${encodeURIComponent(article.slug)}`
          : `/${locale}/articles/${article.slug}`;

        return (
          <article
            key={String(article.id)}
            className="border border-[#E5E0D5] bg-white overflow-hidden flex flex-col justify-between"
          >
            {img && (
              <div className="aspect-[16/10] bg-[#F2EFE7] border-b border-[#E8E4DA] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                {article.category && (
                  <p className="text-xs uppercase tracking-[0.12em] text-[#8B734B] font-semibold">
                    {article.category}
                  </p>
                )}
                <h2 className="font-display text-xl font-semibold text-[#133827]">
                  <Link href={href} className="hover:underline">
                    {title}
                  </Link>
                </h2>
                {excerpt && (
                  <p className="text-sm text-[#4A524D] line-clamp-3">
                    {excerpt}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#E8E4DA] text-xs text-[#6C746E]">
                <span>{formatArchiveDate(article.publishedAt, locale)}</span>
                <Link
                  href={href}
                  className="font-medium text-[#133827] hover:underline"
                >
                  {dict.site.readMore}
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
