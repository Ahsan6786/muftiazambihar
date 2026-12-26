import React from "react";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary, pickLocalized } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedAchievements } from "@/lib/queries";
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
    pageKey: "achievements",
    locale: loc,
    fallbackTitle: "Achievements & Awards",
    fallbackDescription:
      "Verified scholarly milestones, awards, and honours of Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
    path: "achievements",
  });
}

export default async function AchievementsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const items = await getPublishedAchievements();

  return (
    <div>
      <PageHeader
        eyebrow={dict.achievements.eyebrow}
        title={dict.achievements.title}
        subtitle={dict.achievements.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        {items.length === 0 ? (
          <EmptyArchiveState
            title={dict.achievements.title}
            description={dict.common.noRecords}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => {
              const title = pickLocalized(
                item as unknown as Record<string, unknown>,
                "title",
                loc
              );
              const awardedBy = pickLocalized(
                item as unknown as Record<string, unknown>,
                "awardedBy",
                loc
              );
              const desc = pickLocalized(
                item as unknown as Record<string, unknown>,
                "description",
                loc
              );
              const isAwardImage =
                item.documentUrl &&
                /\.(webp|png|jpg|jpeg)(\?|$)/i.test(item.documentUrl);
              const isContain = item.documentUrl.includes("award");

              return (
                <article
                  key={item.id}
                  className="border border-[#EAE7E0] bg-white overflow-hidden flex flex-col"
                >
                  {isAwardImage && (
                    <div
                      className={`aspect-[4/5] border-b border-[#EAE7E0] overflow-hidden ${
                        isContain ? "bg-white p-3" : "bg-[#F3F1EC]"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.documentUrl}
                        alt={title}
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full ${
                          isContain
                            ? "object-contain"
                            : "object-cover object-top"
                        }`}
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {item.year && (
                          <span className="rounded-full font-mono-code px-2.5 py-0.5 border border-[#0F2F22]/25 bg-[#EEF4F1] text-[#0F2F22] font-semibold">
                            {item.year}
                          </span>
                        )}
                        {awardedBy && (
                          <span className="text-[#B59B6B] font-semibold">
                            {awardedBy}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl font-semibold text-[#0F2F22]">
                        {title}
                      </h2>
                      {desc && (
                        <div
                          className="prose-editorial text-sm text-[#525B56]"
                          dangerouslySetInnerHTML={{ __html: desc }}
                        />
                      )}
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
