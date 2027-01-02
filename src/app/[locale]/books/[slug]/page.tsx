import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isValidLocale, LOCALES, type Locale } from "@/i18n/config";
import { getDictionary, localizeMetaValue, pickLocalized } from "@/i18n/utils";
import { getPublishedBookBySlug, getPublishedBooks } from "@/lib/queries";
import { buildEntityMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const items = await getPublishedBooks();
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
  const book = await getPublishedBookBySlug(slug);
  if (!book) {
    return buildEntityMetadata({
      locale: loc,
      rawTitle: "Publication Archive Item",
      rawDescription:
        "Published Islamic book entry from Mufti Muhammad Sanaullah Khan Sanaul Quadri, Mufti-Azam-e-Bihar, Sitamarhi, Bihar.",
      path: `books/${slug}`,
    });
  }

  const bookTitle = pickLocalized(
    book as unknown as Record<string, unknown>,
    "title",
    loc
  );
  const title = book.metaTitle || bookTitle;
  const desc =
    book.metaDescription ||
    pickLocalized(book as unknown as Record<string, unknown>, "summary", loc) ||
    `${bookTitle} — published work by Mufti Muhammad Sanaullah Khan Sanaul Quadri, Sitamarhi, Bihar.`;
  return buildEntityMetadata({
    locale: loc,
    rawTitle: title,
    rawDescription: desc,
    path: `books/${slug}`,
    imageUrl: book.ogImage || book.coverImageUrl,
    noIndex: book.noIndex,
    type: "article",
  });
}

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const book = await getPublishedBookBySlug(slug);

  if (!book) {
    notFound();
  }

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
  const desc = pickLocalized(
    book as unknown as Record<string, unknown>,
    "description",
    loc
  );

  return (
    <div>
      <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-4">
          <Link
            href={`/${loc}/books`}
            className="btn-apple-on-dark btn-apple-sm"
          >
            {dict.site.backToList}
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF9F6]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-base text-[#D2DDD7]">{subtitle}</p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="border border-[#E5E0D5] bg-white p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4 space-y-4">
            <div className="aspect-[3/4] border border-[#DDD8CD] bg-[#133827] text-[#F9F7F2] flex items-center justify-center p-4 text-center overflow-hidden">
              {book.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={book.coverImageUrl}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="border border-[#8B734B] h-full w-full p-4 flex items-center justify-center">
                  <span className="font-display text-lg">{title}</span>
                </div>
              )}
            </div>

            <dl className="text-sm space-y-2 border-t border-[#EAE5DA] pt-4">
              {book.volume && (
                <div>
                  <dt className="text-xs text-[#6C746E]">{dict.books.volumeLabel}</dt>
                  <dd className="font-medium text-[#1C1F1D]">
                    {localizeMetaValue(book.volume, loc)}
                  </dd>
                </div>
              )}
              {book.language && (
                <div>
                  <dt className="text-xs text-[#6C746E]">{dict.books.languageLabel}</dt>
                  <dd className="font-medium text-[#1C1F1D]">
                    {localizeMetaValue(book.language, loc)}
                  </dd>
                </div>
              )}
              {book.publicationYear && (
                <div>
                  <dt className="text-xs text-[#6C746E]">{dict.books.yearLabel}</dt>
                  <dd className="font-medium text-[#1C1F1D]">{book.publicationYear}</dd>
                </div>
              )}
              {book.publisher && (
                <div>
                  <dt className="text-xs text-[#6C746E]">{dict.books.publisherLabel}</dt>
                  <dd className="font-medium text-[#1C1F1D]">{book.publisher}</dd>
                </div>
              )}
            </dl>

            {book.pdfUrl && (
              <a
                href={book.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-apple-primary w-full"
              >
                {dict.site.downloadPdf}
              </a>
            )}
          </div>

          <div className="md:col-span-8">
            <div
              className="prose-editorial text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: desc }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
