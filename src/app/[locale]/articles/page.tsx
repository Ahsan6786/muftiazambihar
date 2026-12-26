import React from "react";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedArticles } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { LiveArticlesClient } from "@/components/public/LiveArticlesClient";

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
        <LiveArticlesClient locale={loc} dict={dict} initialArticles={items} />
      </div>
    </div>
  );
}
