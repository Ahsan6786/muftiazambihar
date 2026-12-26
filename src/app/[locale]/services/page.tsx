import React from "react";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary, localizeMetaValue, pickLocalized } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedServices } from "@/lib/queries";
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
    pageKey: "services",
    locale: loc,
    fallbackTitle: "Religious Services",
    fallbackDescription:
      "Religious and Fatwa services rendered since 1982 by Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
    path: "services",
  });
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const items = await getPublishedServices();

  return (
    <div>
      <PageHeader
        eyebrow={dict.services.eyebrow}
        title={dict.services.title}
        subtitle={dict.services.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        {items.length === 0 ? (
          <EmptyArchiveState
            title={dict.services.title}
            description={dict.common.noRecords}
          />
        ) : (
          <div className="space-y-6 max-w-4xl">
            {items.map((service) => {
              const title = pickLocalized(
                service as unknown as Record<string, unknown>,
                "title",
                loc
              );
              const summary = pickLocalized(
                service as unknown as Record<string, unknown>,
                "summary",
                loc
              );
              const content = pickLocalized(
                service as unknown as Record<string, unknown>,
                "content",
                loc
              );

              return (
                <article
                  key={service.id}
                  className="border border-[#E5E0D5] bg-white p-6 sm:p-10 space-y-4"
                >
                  {service.periodLabel && (
                    <p className="text-xs uppercase tracking-[0.14em] text-[#8B734B] font-semibold">
                      {localizeMetaValue(service.periodLabel, loc)}
                    </p>
                  )}
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#133827]">
                    {title}
                  </h2>
                  {summary && (
                    <p className="text-base text-[#4A524D] font-medium">
                      {summary}
                    </p>
                  )}
                  {content && (
                    <div
                      className="prose-editorial pt-1"
                      dangerouslySetInnerHTML={{ __html: content }}
                    />
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
