import React from "react";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary, localizeMetaValue, pickLocalized } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedBiography, getSiteProfile } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { PortraitFrame } from "@/components/public/PortraitFrame";
import { EmptyArchiveState } from "@/components/public/EmptyArchiveState";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  return buildPageMetadata({
    pageKey: "biography",
    locale: loc,
    fallbackTitle: "Biography — Mufti Muhammad Sanaullah Khan Sanaul Quadri",
    fallbackDescription:
      "Biography and scholarly profile of Mufti-Azam-e-Bihar.",
    path: "biography",
  });
}

export default async function BiographyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);

  const [profile, sections] = await Promise.all([
    getSiteProfile(),
    getPublishedBiography(),
  ]);

  const titles = profile?.honorificTitles ?? [];
  const activeName =
    pickLocalized(
      profile as unknown as Record<string, unknown>,
      "fullName",
      loc
    ) || dict.site.splashName;

  return (
    <div>
      <PageHeader
        eyebrow={dict.biography.eyebrow}
        title={dict.biography.title}
        subtitle={dict.biography.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <aside className="md:col-span-4 space-y-5">
            <PortraitFrame
              portraitUrl={profile?.portraitUrl}
              scholarName={activeName}
            />
            {titles.length > 0 && (
              <div className="border border-[#EAE7E0] bg-white p-5 space-y-3">
                <h2 className="text-[11px] uppercase tracking-[0.14em] text-[#B59B6B] font-semibold">
                  {dict.biography.titlesSection}
                </h2>
                <ul className="divide-y divide-[#EAE7E0]">
                  {titles.map((title, idx) => (
                    <li key={idx} className="py-2 first:pt-0 last:pb-0">
                      <p className="font-display text-base font-semibold text-[#0F2F22]">
                        {loc === "ur"
                          ? title.ur || title.en
                          : loc === "hi"
                            ? title.hi || title.en
                            : title.en}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>

          <div className="md:col-span-8 space-y-6">
            {sections.length === 0 ? (
              <EmptyArchiveState
                title={dict.biography.title}
                description={dict.common.noRecords}
              />
            ) : (
              sections.map((section) => {
                const heading = pickLocalized(
                  section as unknown as Record<string, unknown>,
                  "title",
                  loc
                );
                const contentHtml = pickLocalized(
                  section as unknown as Record<string, unknown>,
                  "content",
                  loc
                );
                return (
                  <article
                    key={section.id}
                    className="border border-[#EAE7E0] bg-white p-6 sm:p-8 space-y-4"
                  >
                    {section.periodLabel && (
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#B59B6B] font-semibold">
                        {localizeMetaValue(section.periodLabel, loc)}
                      </p>
                    )}
                    <h2 className="font-display text-2xl font-semibold text-[#0F2F22]">
                      {heading}
                    </h2>
                    {section.imageUrl && (
                      <div className="border border-[#EAE7E0] bg-[#F3F1EC] overflow-hidden aspect-[4/3] sm:aspect-[16/10] w-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={section.imageUrl}
                          alt={heading}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                    )}
                    <div
                      className="prose-editorial text-sm sm:text-base leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: contentHtml }}
                    />
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
