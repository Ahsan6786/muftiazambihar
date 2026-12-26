import React from "react";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary, pickLocalized } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedEducation } from "@/lib/queries";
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
    pageKey: "education",
    locale: loc,
    fallbackTitle: "Education & Islamic Studies",
    fallbackDescription:
      "Academic and Islamic seminary credentials of Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
    path: "education",
  });
}

export default async function EducationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const items = await getPublishedEducation();

  return (
    <div>
      <PageHeader
        eyebrow={dict.education.eyebrow}
        title={dict.education.title}
        subtitle={dict.education.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        {items.length === 0 ? (
          <EmptyArchiveState
            title={dict.education.title}
            description={dict.common.noRecords}
          />
        ) : (
          <div className="space-y-5 max-w-4xl">
            {items.map((edu, idx) => {
              const degree = pickLocalized(
                edu as unknown as Record<string, unknown>,
                "degree",
                loc
              );
              const institution = pickLocalized(
                edu as unknown as Record<string, unknown>,
                "institution",
                loc
              );
              const location = pickLocalized(
                edu as unknown as Record<string, unknown>,
                "location",
                loc
              );
              const desc = pickLocalized(
                edu as unknown as Record<string, unknown>,
                "description",
                loc
              );

              return (
                <article
                  key={edu.id}
                  className="border border-[#E5E0D5] bg-white p-6 sm:p-8 flex flex-col sm:flex-row gap-5"
                >
                  <div className="sm:w-16 shrink-0">
                    <span className="inline-block rounded-full font-mono-code text-xs px-3 py-1 border border-[#133827]/30 text-[#133827] bg-[#EBF1EE]">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="space-y-3 flex-1">
                    <h2 className="font-display text-2xl font-semibold text-[#133827]">
                      {degree}
                    </h2>
                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-[#4A524D]">
                      {institution && (
                        <span>
                          <strong className="text-[#1C1F1D]">
                            {dict.education.institutionLabel}:
                          </strong>{" "}
                          {institution}
                        </span>
                      )}
                      {location && (
                        <span>
                          <strong className="text-[#1C1F1D]">
                            {dict.education.locationLabel}:
                          </strong>{" "}
                          {location}
                        </span>
                      )}
                      {edu.period && (
                        <span>
                          <strong className="text-[#1C1F1D]">
                            {dict.education.periodLabel}:
                          </strong>{" "}
                          {edu.period}
                        </span>
                      )}
                    </div>
                    {desc && (
                      <div
                        className="prose-editorial text-sm sm:text-base"
                        dangerouslySetInnerHTML={{ __html: desc }}
                      />
                    )}
                    {edu.documentUrl && (
                      <a
                        href={edu.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-apple-secondary btn-apple-sm"
                      >
                        {dict.education.documentLabel}
                      </a>
                    )}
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
