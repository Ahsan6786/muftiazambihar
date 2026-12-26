"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { formatArchiveDate } from "@/i18n/utils";
import { apiFetch } from "@/lib/aws-api";

interface ArticleRecord {
  title: string;
  description?: string;
  content: string;
  featuredImage?: string;
  images?: string[];
  publishedAt: string | null;
}

export function ArticleViewClient({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const [article, setArticle] = useState<ArticleRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const slug = new URLSearchParams(window.location.search).get("slug") || "";
        if (!slug) return;
        const res = await apiFetch(`/api/articles/${encodeURIComponent(slug)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { item?: ArticleRecord };
        if (active) setArticle(data?.item ?? null);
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
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 text-sm text-[#D2DDD7]">
        {dict.common.loading}
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 space-y-4">
        <Link href={`/${locale}/articles`} className="btn-apple-on-dark btn-apple-sm">
          {dict.site.backToList}
        </Link>
        <div className="border border-[#E5E0D5] bg-white p-8 text-center text-[#141715]">
          {dict.articles.emptyTitle}
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-4">
          <Link
            href={`/${locale}/articles`}
            className="btn-apple-on-dark btn-apple-sm"
          >
            {dict.site.backToList}
          </Link>
          {article.publishedAt && (
            <p className="text-xs uppercase tracking-[0.14em] text-[#D6BF8C] font-semibold">
              {formatArchiveDate(article.publishedAt, locale)}
            </p>
          )}
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF9F6]">
            {article.title}
          </h1>
          {article.description && (
            <p className="text-sm sm:text-base text-[#D2DDD7]">
              {article.description}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
        <article className="border border-[#E5E0D5] bg-white p-6 sm:p-10 space-y-6">
          {article.featuredImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.featuredImage}
              alt={article.title}
              className="w-full max-h-[420px] object-cover border border-[#E8E4DA]"
            />
          )}
          <div
            className="prose-editorial text-base leading-relaxed"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
          {article.images && article.images.length > 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E8E4DA]">
              {article.images
                .filter((u) => u !== article.featuredImage)
                .map((url) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={url}
                    src={url}
                    alt={article.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-56 object-cover border border-[#E8E4DA]"
                  />
                ))}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
