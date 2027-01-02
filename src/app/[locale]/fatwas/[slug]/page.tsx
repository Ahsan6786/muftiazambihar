import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isValidLocale, LOCALES, type Locale } from "@/i18n/config";
import { formatArchiveDate, getDictionary, pickLocalized } from "@/i18n/utils";
import { getPublishedFatwaBySlug, getPublishedFatwas } from "@/lib/queries";
import { buildEntityMetadata } from "@/lib/seo";
import { FatwaDetailClient } from "@/components/public/FatwaDetailClient";

export async function generateStaticParams() {
  const items = await getPublishedFatwas();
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
  const fatwa = await getPublishedFatwaBySlug(slug);
  if (!fatwa) {
    return buildEntityMetadata({
      locale: loc,
      rawTitle: "Fatwa Archive Item",
      rawDescription:
        "Fatwa item from the official scholarly archive of Mufti Muhammad Sanaullah Khan Sanaul Quadri in Sitamarhi, Bihar.",
      path: `fatwas/${slug}`,
    });
  }

  const questionTitle = pickLocalized(
    fatwa as unknown as Record<string, unknown>,
    "questionTitle",
    loc
  );
  const title = fatwa.metaTitle || `Fatwa #${fatwa.fatwaNumber}: ${questionTitle}`;
  const desc =
    fatwa.metaDescription ||
    `Fatwa #${fatwa.fatwaNumber} (${questionTitle}) by Mufti Muhammad Sanaullah Khan Sanaul Quadri, Mufti-Azam-e-Bihar, Sitamarhi.`;
  return buildEntityMetadata({
    locale: loc,
    rawTitle: title,
    rawDescription: desc,
    path: `fatwas/${slug}`,
    imageUrl: fatwa.ogImage,
    noIndex: fatwa.noIndex,
    type: "article",
    publishedTime: fatwa.publishedAt ? fatwa.publishedAt.toISOString() : undefined,
  });
}

export default async function FatwaDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);

  const fatwa = await getPublishedFatwaBySlug(slug);
  if (!fatwa) {
    notFound();
  }

  const categoryLabel =
    dict.fatwas.categories[fatwa.category] || fatwa.category;
  const dateStr = formatArchiveDate(fatwa.publishedAt, loc);

  return (
    <div>
      <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-4">
          <Link
            href={`/${loc}/fatwas`}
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
              loc
            )}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
        <FatwaDetailClient
          initialLocale={loc}
          dict={dict}
          fatwa={{
            fatwaNumber: fatwa.fatwaNumber,
            questionTitleEn: fatwa.questionTitleEn,
            questionTitleUr: fatwa.questionTitleUr,
            questionTitleHi: fatwa.questionTitleHi,
            questionEn: fatwa.questionEn,
            questionUr: fatwa.questionUr,
            questionHi: fatwa.questionHi,
            answerEn: fatwa.answerEn,
            answerUr: fatwa.answerUr,
            answerHi: fatwa.answerHi,
            arabicReferences: fatwa.arabicReferences,
            pdfUrl: fatwa.pdfUrl,
          }}
        />
      </div>
    </div>
  );
}

