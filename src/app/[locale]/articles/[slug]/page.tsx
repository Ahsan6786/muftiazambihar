import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isValidLocale, LOCALES, type Locale } from "@/i18n/config";
import { formatArchiveDate, getDictionary, pickLocalized } from "@/i18n/utils";
import { getPublishedArticleBySlug, getPublishedArticles } from "@/lib/queries";
import { buildEntityMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const items = await getPublishedArticles();
  if (items.length === 0) {
    return LOCALES.map((locale) => ({ locale, slug: "sample" }));
  }
  return LOCALES.flatMap((locale) =>
    items.map((item) => ({ locale, slug: item.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const article = await getPublishedArticleBySlug(slug);
  if (!article) {
    return buildEntityMetadata({
      locale: loc,
      rawTitle: "Scholarly Article Archive",
      rawDescription:
        "Scholarly essay from the archive of Mufti Muhammad Sanaullah Khan Sanaul Quadri, Mufti-Azam-e-Bihar, Sitamarhi, Bihar.",
      path: `articles/${slug}`,
    });
  }

  const articleTitle = pickLocalized(
    article as unknown as Record<string, unknown>,
    "title",
    loc
  );
  const title = article.metaTitle || articleTitle;
  const desc =
    article.metaDescription ||
    pickLocalized(article as unknown as Record<string, unknown>, "excerpt", loc) ||
    `${articleTitle} — scholarly article by Mufti Muhammad Sanaullah Khan Sanaul Quadri, Sitamarhi, Bihar.`;
  return buildEntityMetadata({
    locale: loc,
    rawTitle: title,
    rawDescription: desc,
    path: `articles/${slug}`,
    imageUrl: article.ogImage || article.coverImageUrl,
    noIndex: article.noIndex,
    type: "article",
    publishedTime: article.publishedAt
      ? article.publishedAt.toISOString()
      : undefined,
  });
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const article = await getPublishedArticleBySlug(slug);
  if (!article) notFound();

  const title = pickLocalized(
    article as unknown as Record<string, unknown>,
    "title",
    loc
  );
  const content = pickLocalized(
    article as unknown as Record<string, unknown>,
    "content",
    loc
  );

  return (
    <div>
      <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-4">
          <Link
            href={`/${loc}/articles`}
            className="btn-apple-on-dark btn-apple-sm"
          >
            {dict.site.backToList}
          </Link>
          <p className="text-xs uppercase tracking-[0.14em] text-[#D6BF8C] font-semibold">
            {article.category}
            {article.publishedAt
              ? ` • ${formatArchiveDate(article.publishedAt, loc)}`
              : ""}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF9F6]">
            {title}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
        <article className="border border-[#E5E0D5] bg-white p-6 sm:p-10 space-y-6">
          {article.coverImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.coverImageUrl}
              alt={title}
              className="w-full max-h-[420px] object-cover border border-[#E8E4DA]"
            />
          )}
          <div
            className="prose-editorial text-base leading-relaxed"
            dangerouslySetInnerHTML={{ __html: content }}
          />
          {article.attachmentUrl && (
            <div className="pt-4 border-t border-[#E8E4DA]">
              <a
                href={article.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block border border-[#133827] bg-[#133827] px-5 py-2.5 text-xs font-medium text-[#F9F7F2]"
              >
                {dict.site.downloadPdf}
              </a>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}

