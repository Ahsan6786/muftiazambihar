import React from "react";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary, pickLocalized } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedTeachers } from "@/lib/queries";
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
    pageKey: "teachers",
    locale: loc,
    fallbackTitle: "Teachers & Institutions",
    fallbackDescription:
      "Respected teachers and institutions of Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
    path: "teachers",
  });
}

export default async function TeachersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const items = await getPublishedTeachers();

  return (
    <div>
      <PageHeader
        eyebrow={dict.teachers.eyebrow}
        title={dict.teachers.title}
        subtitle={dict.teachers.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        {items.length === 0 ? (
          <EmptyArchiveState
            title={dict.teachers.title}
            description={dict.common.noRecords}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((teacher) => {
              const name = pickLocalized(
                teacher as unknown as Record<string, unknown>,
                "name",
                loc
              );
              const title = pickLocalized(
                teacher as unknown as Record<string, unknown>,
                "title",
                loc
              );
              const institution = pickLocalized(
                teacher as unknown as Record<string, unknown>,
                "institution",
                loc
              );
              const location = pickLocalized(
                teacher as unknown as Record<string, unknown>,
                "location",
                loc
              );
              const bio = pickLocalized(
                teacher as unknown as Record<string, unknown>,
                "bio",
                loc
              );

              return (
                <article
                  key={teacher.id}
                  className="border border-[#E5E0D5] bg-white p-7 flex flex-col gap-4"
                >
                  {teacher.imageUrl && (
                    <div className="aspect-[4/3] bg-[#F2EFE7] border border-[#EAE5DA] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={teacher.imageUrl}
                        alt={name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div>
                    {title && (
                      <p className="text-xs uppercase tracking-[0.12em] text-[#8B734B] font-semibold">
                        {title}
                      </p>
                    )}
                    <h2 className="mt-1 font-display text-2xl font-semibold text-[#133827]">
                      {name}
                    </h2>
                  </div>
                  {(location || institution) && (
                    <div className="text-sm text-[#4A524D] space-y-1 border-t border-[#EAE5DA] pt-3">
                      {institution && (
                        <p>
                          <strong className="text-[#1C1F1D]">
                            {dict.teachers.institutionLabel}:
                          </strong>{" "}
                          {institution}
                        </p>
                      )}
                      {location && (
                        <p>
                          <strong className="text-[#1C1F1D]">
                            {dict.teachers.locationLabel}:
                          </strong>{" "}
                          {location}
                        </p>
                      )}
                    </div>
                  )}
                  {bio && (
                    <div
                      className="prose-editorial text-sm text-[#4A524D]"
                      dangerouslySetInnerHTML={{ __html: bio }}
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
