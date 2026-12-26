import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { formatArchiveDate, getDictionary, pickLocalized } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedArticles } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { EmptyArchiveState } from "@/components/public/EmptyArchiveState";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  return buildPageMetadata({
    pageKey: "articles",
    locale: loc,
    fallbackTitle: "Scholarly Articles",
    fallbackDescription:
      "Essays and scholarly articles by Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
    path: "articles",
  });
}

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const items = await getPublishedArticles();

  return (
    <div>
      <PageHeader
        eyebrow={dict.articles.eyebrow}
        title={dict.articles.title}
        subtitle={dict.articles.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        {items.length === 0 ? (
          <EmptyArchiveState
            title={dict.articles.emptyTitle}
            description={dict.articles.emptyDesc}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((article) => {
              const title = pickLocalized(
                article as unknown as Record<string, unknown>,
                "title",
                loc
              );
              const excerpt = pickLocalized(
                article as unknown as Record<string, unknown>,
                "excerpt",
                loc
              );
              return (
                <article
                  key={article.id}
                  className="border border-[#E5E0D5] bg-white overflow-hidden flex flex-col justify-between"
                >
                  {article.coverImageUrl && (
                    <div className="aspect-[16/10] bg-[#F2EFE7] border-b border-[#E8E4DA] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.coverImageUrl}
                        alt={title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs uppercase tracking-[0.12em] text-[#8B734B] font-semibold">
                        {article.category}
                      </p>
                      <h2 className="font-display text-xl font-semibold text-[#133827]">
                        <Link
                          href={`/${loc}/articles/${article.slug}`}
                          className="hover:underline"
                        >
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
                      <span>{formatArchiveDate(article.publishedAt, loc)}</span>
                      <Link
                        href={`/${loc}/articles/${article.slug}`}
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
        )}
      </div>
    </div>
  );
}

