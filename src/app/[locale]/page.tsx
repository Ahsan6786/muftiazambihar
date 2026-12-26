import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import {
  formatArchiveDate,
  getDictionary,
  localizeMetaValue,
  pickLocalized,
} from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import {
  getSiteProfile,
  getPublishedFatwas,
  getPublishedBooks,
  getPublishedSpeeches,
  getPublishedGallery,
  getPublishedServices,
} from "@/lib/queries";
import { PortraitFrame } from "@/components/public/PortraitFrame";
import { MediaShowcaseClient } from "@/components/public/MediaShowcaseClient";
import { VideoPlayer } from "@/components/public/VideoPlayer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  return buildPageMetadata({
    pageKey: "home",
    locale: loc,
    fallbackTitle: "Mufti Muhammad Sanaullah Khan Sanaul Quadri",
    fallbackDescription:
      "Official website of Mufti Muhammad Sanaullah Khan Sanaul Quadri, Sitamarhi, Bihar.",
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);

  const [
    profile,
    latestFatwas,
    featuredBooks,
    featuredSpeeches,
    galleryPhotos,
    services,
  ] = await Promise.all([
    getSiteProfile(),
    getPublishedFatwas({ limit: 5 }),
    getPublishedBooks(4),
    getPublishedSpeeches(3),
    getPublishedGallery(3),
    getPublishedServices(),
  ]);

  const activeName = pickLocalized(
    profile as unknown as Record<string, unknown>,
    "fullName",
    loc
  );
  const heroSubtitle = pickLocalized(
    profile as unknown as Record<string, unknown>,
    "heroSubtitle",
    loc
  );
  const shortIntro = pickLocalized(
    profile as unknown as Record<string, unknown>,
    "shortIntro",
    loc
  );
  const officeAddress = pickLocalized(
    profile as unknown as Record<string, unknown>,
    "officeAddress",
    loc
  );
  const villageAddress = pickLocalized(
    profile as unknown as Record<string, unknown>,
    "villageAddress",
    loc
  );
  const phones = profile?.phones?.length
    ? profile.phones
    : ["9031887361", "9006464004"];
  const titles = profile?.honorificTitles ?? [];

  const showcaseItems = galleryPhotos.map((item) => ({
    id: item.id,
    title: pickLocalized(
      item as unknown as Record<string, unknown>,
      "title",
      loc
    ),
    subtitle: [item.year, localizeMetaValue(item.location, loc)]
      .filter(Boolean)
      .join(" • "),
    imageUrl: item.imageUrl,
    isContain:
      item.category === "scanned_document" ||
      item.imageUrl.includes("award"),
  }));

  const featuredVideo = featuredSpeeches.find((s) => Boolean(s.videoUrl));

  return (
    <div>
      {/* 1. Formatted Editorial Hero */}
      <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
            <div className="md:col-span-5 order-first md:order-last">
              <PortraitFrame
                portraitUrl={profile?.portraitUrl}
                scholarName={activeName}
              />
            </div>

            <div className="md:col-span-7 text-center md:text-start space-y-5">
              <div className="flex items-center justify-center md:justify-start gap-3">
                <span className="h-px w-6 bg-[#D6BF8C]" aria-hidden="true" />
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#D6BF8C] font-semibold">
                  {dict.home.heroEyebrow}
                </p>
              </div>

              <h1 className="text-balance font-display text-[30px] sm:text-4xl lg:text-[44px] font-semibold text-[#FAF9F6] leading-[1.14]">
                {activeName}
              </h1>

              {titles.length > 0 && (
                <ul className="flex flex-wrap justify-center md:justify-start gap-2">
                  {titles.map((t, idx) => {
                    const label =
                      loc === "ur"
                        ? t.ur || t.en
                        : loc === "hi"
                          ? t.hi || t.en
                          : t.en;
                    return (
                      <li
                        key={idx}
                        className="rounded-full border border-white/20 bg-white px-3.5 py-1 text-xs sm:text-[13px] font-medium text-[#0F2F22]"
                      >
                        {label}
                      </li>
                    );
                  })}
                </ul>
              )}

              {heroSubtitle && (
                <p className="text-sm sm:text-base text-[#D2DDD7] max-w-xl mx-auto md:mx-0 leading-[1.75]">
                  {heroSubtitle}
                </p>
              )}

              <div className="grid grid-cols-2 sm:inline-flex sm:flex-wrap gap-3 pt-1">
                <Link
                  href={`/${loc}/biography`}
                  className="btn-apple-light w-full sm:w-auto text-center"
                >
                  {dict.site.exploreBiography}
                </Link>
                <Link
                  href={`/${loc}/fatwas`}
                  className="btn-apple-on-dark w-full sm:w-auto text-center"
                >
                  {dict.site.browseFatwas}
                </Link>
                <Link
                  href="/admin/login"
                  className="btn-apple-on-dark col-span-2 sm:col-span-1 w-full sm:w-auto text-center border-[#C8AD76]"
                >
                  {dict.site.postButton}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Concise Profile & Milestones */}
      <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            <div className="md:col-span-8 border border-[#E2DFD7] bg-white p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[#0F2F22]">
                  {dict.home.introHeading}
                </h2>
                <p className="text-sm sm:text-base text-[#525B56] leading-relaxed">
                  {shortIntro}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href={`/${loc}/education`}
                  className="btn-apple-secondary btn-apple-sm"
                >
                  {dict.nav.education}
                </Link>
                <Link
                  href={`/${loc}/teachers`}
                  className="btn-apple-secondary btn-apple-sm"
                >
                  {dict.nav.teachers}
                </Link>
              </div>
            </div>

            <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-3">
              <div className="border border-[#E2DFD7] bg-white p-5 flex flex-col justify-center">
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#B59B6B] font-semibold">
                  {dict.home.servingSinceLabel}
                </p>
                <p className="mt-1.5 font-display text-3xl font-semibold text-[#0F2F22]">
                  1982
                </p>
              </div>
              <div className="border border-[#E2DFD7] bg-white p-5 flex flex-col justify-center">
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#B59B6B] font-semibold">
                  {dict.home.titleYearLabel}
                </p>
                <p className="mt-1.5 font-display text-3xl font-semibold text-[#0F2F22]">
                  2018
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Published Fatwas (Prominent, Formatted) */}
      <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-[#FAF9F6]">
              {dict.home.latestFatwasHeading}
            </h2>
            <Link
              href={`/${loc}/fatwas`}
              className="btn-apple-on-dark btn-apple-sm shrink-0"
            >
              {dict.site.viewAll}
            </Link>
          </div>

          {latestFatwas.length > 0 ? (
            <div className="divide-y divide-[#EAE7E0] border border-[#EAE7E0] bg-white overflow-hidden">
              {latestFatwas.map((fatwa) => (
                <Link
                  key={fatwa.id}
                  href={`/${loc}/fatwas/${fatwa.slug}`}
                  className="block p-5 hover:bg-[#FAF9F6] transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-2.5 text-xs mb-1.5">
                    <span className="rounded-full font-mono-code px-2.5 py-0.5 border border-[#0F2F22]/25 text-[#0F2F22] bg-[#EEF4F1]">
                      {dict.fatwas.fatwaNoLabel} {fatwa.fatwaNumber}
                    </span>
                    <span className="text-[#B59B6B] font-semibold uppercase tracking-wider">
                      {dict.fatwas.categories[fatwa.category] || fatwa.category}
                    </span>
                    {fatwa.publishedAt && (
                      <span className="text-[#7C847F]">
                        {formatArchiveDate(fatwa.publishedAt, loc)}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-[#141715]">
                    {pickLocalized(
                      fatwa as unknown as Record<string, unknown>,
                      "questionTitle",
                      loc
                    )}
                  </h3>
                </Link>
              ))}
            </div>
          ) : (
            <div className="border border-[#EAE7E0] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#525B56]">{dict.fatwas.subtitle}</p>
              <Link
                href={`/${loc}/fatwas`}
                className="btn-apple-primary btn-apple-sm shrink-0"
              >
                {dict.site.browseFatwas}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 4. Awards & Ceremonial Photographs (Compact) */}
      {showcaseItems.length > 0 && (
        <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-[#FAF9F6]">
                {dict.home.galleryHeading}
              </h2>
              <div className="flex gap-2">
                <Link
                  href={`/${loc}/achievements`}
                  className="btn-apple-on-dark btn-apple-sm"
                >
                  {dict.nav.achievements}
                </Link>
                <Link
                  href={`/${loc}/gallery`}
                  className="btn-apple-light btn-apple-sm"
                >
                  {dict.site.viewAll}
                </Link>
              </div>
            </div>

            <MediaShowcaseClient items={showcaseItems} dict={dict} />
          </div>
        </section>
      )}

      {/* 5. Featured Video + Books & Services */}
      <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-12">
          {featuredVideo && (
            <div className="border border-[#EAE7E0] bg-white p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-3">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#B59B6B] font-semibold">
                  {dict.home.featuredVideoLabel}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F2F22]">
                  {pickLocalized(
                    featuredVideo as unknown as Record<string, unknown>,
                    "title",
                    loc
                  )}
                </h2>
                {pickLocalized(
                  featuredVideo as unknown as Record<string, unknown>,
                  "description",
                  loc
                ) && (
                  <div
                    className="prose-editorial text-sm text-[#525B56]"
                    dangerouslySetInnerHTML={{
                      __html: pickLocalized(
                        featuredVideo as unknown as Record<string, unknown>,
                        "description",
                        loc
                      ),
                    }}
                  />
                )}
                <div className="pt-1">
                  <Link
                    href={`/${loc}/speeches`}
                    className="btn-apple-secondary btn-apple-sm"
                  >
                    {dict.site.viewAll}
                  </Link>
                </div>
              </div>
              <div className="md:col-span-5">
                <VideoPlayer
                  src={featuredVideo.videoUrl}
                  poster={featuredVideo.thumbnailUrl}
                  title={pickLocalized(
                    featuredVideo as unknown as Record<string, unknown>,
                    "title",
                    loc
                  )}
                  watchLabel={dict.site.watchVideo}
                />
              </div>
            </div>
          )}

          {/* Books */}
          <div>
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="font-display text-2xl font-semibold text-[#FAF9F6]">
                {dict.home.booksHeading}
              </h2>
              <Link
                href={`/${loc}/books`}
                className="btn-apple-on-dark btn-apple-sm shrink-0"
              >
                {dict.site.viewAll}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {featuredBooks.map((book) => (
                <Link
                  key={book.id}
                  href={`/${loc}/books/${book.slug}`}
                  className="border border-[#EAE7E0] bg-white p-5 flex gap-4 hover:border-[#0F2F22] transition-colors"
                >
                  <div className="w-16 h-24 shrink-0 bg-[#0F2F22] text-[#FAF9F6] flex items-center justify-center p-2 text-center overflow-hidden">
                    {book.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={book.coverImageUrl}
                        alt={pickLocalized(
                          book as unknown as Record<string, unknown>,
                          "title",
                          loc
                        )}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-[11px] leading-tight">
                        {pickLocalized(
                          book as unknown as Record<string, unknown>,
                          "title",
                          loc
                        )}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 min-w-0">
                    {book.volume && (
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#B59B6B] font-semibold">
                        {localizeMetaValue(book.volume, loc)}
                      </p>
                    )}
                    <h3 className="font-display text-lg font-semibold text-[#0F2F22]">
                      {pickLocalized(
                        book as unknown as Record<string, unknown>,
                        "title",
                        loc
                      )}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#525B56] line-clamp-2">
                      {pickLocalized(
                        book as unknown as Record<string, unknown>,
                        "summary",
                        loc
                      )}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Services */}
          {services.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {services.slice(0, 2).map((srv) => (
                <div
                  key={srv.id}
                  className="border border-[#EAE7E0] bg-white p-5 space-y-1.5"
                >
                  {srv.periodLabel && (
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#B59B6B] font-semibold">
                      {localizeMetaValue(srv.periodLabel, loc)}
                    </p>
                  )}
                  <h3 className="font-display text-lg font-semibold text-[#0F2F22]">
                    {pickLocalized(
                      srv as unknown as Record<string, unknown>,
                      "title",
                      loc
                    )}
                  </h3>
                  <p className="text-sm text-[#525B56]">
                    {pickLocalized(
                      srv as unknown as Record<string, unknown>,
                      "summary",
                      loc
                    )}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Contact Bar */}
      <section className="bg-[#0F2F22]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
          <div className="border border-[#EAE7E0] bg-white p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-8 space-y-1.5">
              <h2 className="font-display text-xl font-semibold text-[#0F2F22]">
                {dict.home.contactHeading}
              </h2>
              <p className="text-sm text-[#141715]">{officeAddress}</p>
              <p className="text-xs text-[#525B56]">{villageAddress}</p>
              <div className="flex flex-wrap gap-2 pt-1 font-mono-code text-xs" dir="ltr">
                {phones.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone}`}
                    className="rounded-full border border-[#E2DFD7] bg-white px-3 py-1 text-[#0F2F22] hover:border-[#0F2F22]"
                  >
                    {phone}
                  </a>
                ))}
              </div>
            </div>
            <div className="md:col-span-4 flex md:justify-end">
              <Link href={`/${loc}/contact`} className="btn-apple-primary">
                {dict.nav.contact}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
