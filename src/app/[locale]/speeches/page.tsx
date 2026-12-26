import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { formatArchiveDate, getDictionary, pickLocalized } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedSpeeches } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { EmptyArchiveState } from "@/components/public/EmptyArchiveState";
import { AudioPlayer } from "@/components/public/AudioPlayer";
import { VideoPlayer } from "@/components/public/VideoPlayer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  return buildPageMetadata({
    pageKey: "speeches",
    locale: loc,
    fallbackTitle: "Speeches & Lectures",
    fallbackDescription:
      "Recorded audio and video lectures of Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
    path: "speeches",
  });
}

export default async function SpeechesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const items = await getPublishedSpeeches();

  return (
    <div>
      <PageHeader
        eyebrow={dict.speeches.eyebrow}
        title={dict.speeches.title}
        subtitle={dict.speeches.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        {items.length === 0 ? (
          <EmptyArchiveState
            title={dict.speeches.emptyTitle}
            description={dict.speeches.emptyDesc}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {items.map((speech) => {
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
                <article
                  key={speech.id}
                  className="border border-[#E5E0D5] bg-white p-6 sm:p-8 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2 text-xs text-[#8B734B] font-semibold uppercase tracking-wider">
                      {occasion && <span>{occasion}</span>}
                      {location && <span>• {location}</span>}
                      {speech.duration && <span>• {speech.duration}</span>}
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-[#133827]">
                      <Link
                        href={`/${loc}/speeches/${speech.slug}`}
                        className="hover:underline"
                      >
                        {title}
                      </Link>
                    </h2>
                    {speech.recordedDate && (
                      <p className="text-xs text-[#6C746E]">
                        {formatArchiveDate(speech.recordedDate, loc)}
                      </p>
                    )}
                    {desc && (
                      <div
                        className="prose-editorial text-sm text-[#4A524D]"
                        dangerouslySetInnerHTML={{ __html: desc }}
                      />
                    )}
                  </div>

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

                  <div>
                    <Link
                      href={`/${loc}/speeches/${speech.slug}`}
                      className="btn-apple-primary btn-apple-sm"
                    >
                      {dict.site.readMore}
                    </Link>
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
