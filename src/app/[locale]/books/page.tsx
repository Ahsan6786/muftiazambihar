import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary, localizeMetaValue, pickLocalized } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedArticles, getPublishedBooks } from "@/lib/queries";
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
    pageKey: "books",
    locale: loc,
    fallbackTitle: "Books & Publications",
    fallbackDescription:
      "Published books and scholarly treatises by Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
    path: "books",
  });
}

export default async function BooksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const [booksList, recentArticles] = await Promise.all([
    getPublishedBooks(),
    getPublishedArticles(4),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow={dict.books.eyebrow}
        title={dict.books.title}
        subtitle={dict.books.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-12">
        {booksList.length === 0 ? (
          <EmptyArchiveState
            title={dict.books.title}
            description={dict.common.noRecords}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {booksList.map((book) => {
              const title = pickLocalized(
                book as unknown as Record<string, unknown>,
                "title",
                loc
              );
              const subtitle = pickLocalized(
                book as unknown as Record<string, unknown>,
                "subtitle",
                loc
              );
              const summary = pickLocalized(
                book as unknown as Record<string, unknown>,
                "summary",
                loc
              );

              return (
                <article
                  key={book.id}
                  className="border border-[#E5E0D5] bg-white p-6 sm:p-8 flex flex-col sm:flex-row gap-6"
                >
                  <div className="w-28 h-40 shrink-0 border border-[#DDD8CD] bg-[#133827] text-[#F9F7F2] flex items-center justify-center p-3 text-center overflow-hidden">
                    {book.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={book.coverImageUrl}
                        alt={title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="border border-[#8B734B] h-full w-full p-2 flex items-center justify-center">
                        <span className="font-display text-sm leading-snug">
                          {title}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-3 text-xs text-[#8B734B] font-semibold uppercase tracking-wider">
                        {book.volume && (
                          <span>{localizeMetaValue(book.volume, loc)}</span>
                        )}
                        {book.language && (
                          <span>{localizeMetaValue(book.language, loc)}</span>
                        )}
                        {book.publicationYear && (
                          <span>{book.publicationYear}</span>
                        )}
                      </div>
                      <h2 className="font-display text-2xl font-semibold text-[#133827]">
                        <Link
                          href={`/${loc}/books/${book.slug}`}
                          className="hover:underline"
                        >
                          {title}
                        </Link>
                      </h2>
                      {subtitle && (
                        <p className="text-sm text-[#6C746E]">{subtitle}</p>
                      )}
                      {summary && (
                        <p className="text-sm text-[#4A524D] leading-relaxed">
                          {summary}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <Link
                        href={`/${loc}/books/${book.slug}`}
                        className="btn-apple-primary btn-apple-sm"
                      >
                        {dict.books.readBookDetails}
                      </Link>
                      {book.pdfUrl && (
                        <a
                          href={book.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-apple-secondary btn-apple-sm"
                        >
                          {dict.site.downloadPdf}
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {recentArticles.length > 0 && (
          <section className="border-t border-[#1D4B38] pt-12">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="font-display text-2xl font-semibold text-[#FAF9F6]">
                {dict.books.articlesHeading}
              </h2>
              <Link
                href={`/${loc}/articles`}
                className="btn-apple-on-dark btn-apple-sm"
              >
                {dict.books.browseArticles}
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recentArticles.map((art) => (
                <Link
                  key={art.id}
                  href={`/${loc}/articles/${art.slug}`}
                  className="border border-[#E5E0D5] bg-white p-6 hover:border-[#133827] transition-colors space-y-2"
                >
                  <h3 className="font-display text-xl font-semibold text-[#133827]">
                    {pickLocalized(
                      art as unknown as Record<string, unknown>,
                      "title",
                      loc
                    )}
                  </h3>
                  <p className="text-sm text-[#4A524D] line-clamp-2">
                    {pickLocalized(
                      art as unknown as Record<string, unknown>,
                      "excerpt",
                      loc
                    )}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
