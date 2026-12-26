import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isValidLocale, LOCALES, type Locale } from "@/i18n/config";
import { formatArchiveDate, getDictionary, pickLocalized } from "@/i18n/utils";
import { getPublishedSpeechBySlug, getPublishedSpeeches } from "@/lib/queries";
import { AudioPlayer } from "@/components/public/AudioPlayer";
import { VideoPlayer } from "@/components/public/VideoPlayer";

export async function generateStaticParams() {
  const items = await getPublishedSpeeches();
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
  const speech = await getPublishedSpeechBySlug(slug);
  if (!speech) return { title: "Speech Not Found" };

  const title =
    speech.metaTitle ||
    pickLocalized(speech as unknown as Record<string, unknown>, "title", loc);
  return {
    title,
    description: speech.metaDescription || title,
    robots: speech.noIndex ? { index: false, follow: false } : undefined,
    openGraph: speech.ogImage ? { images: [{ url: speech.ogImage }] } : undefined,
  };
}

export default async function SpeechDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const speech = await getPublishedSpeechBySlug(slug);
  if (!speech) notFound();

  const title = pickLocalized(
    speech as unknown as Record<string, unknown>,
    "title",
    loc
  );
  const occasion = pickLocalized(
    speech as unknown as Record<string, unknown>,
    "occasion",
    loc
  );
  const location = pickLocalized(
    speech as unknown as Record<string, unknown>,
    "location",
    loc
  );
  const desc = pickLocalized(
    speech as unknown as Record<string, unknown>,
    "description",
    loc
  );

  return (
    <div>
      <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-4">
          <Link
            href={`/${loc}/speeches`}
            className="btn-apple-on-dark btn-apple-sm"
          >
            {dict.site.backToList}
          </Link>
          <p className="text-xs uppercase tracking-[0.14em] text-[#D6BF8C] font-semibold">
            {[occasion, location, formatArchiveDate(speech.recordedDate, loc)]
              .filter(Boolean)
              .join(" • ")}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF9F6]">
            {title}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="border border-[#E5E0D5] bg-white p-6 sm:p-10 space-y-8">
          {speech.videoUrl && (
            <VideoPlayer
              src={speech.videoUrl}
              poster={speech.thumbnailUrl}
              title={title}
              watchLabel={dict.site.watchVideo}
            />
          )}
          {speech.audioUrl && (
            <AudioPlayer src={speech.audioUrl} title={dict.site.listenAudio} />
          )}
          {desc && (
            <div
              className="prose-editorial text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: desc }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
