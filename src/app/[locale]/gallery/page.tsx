import React from "react";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedGallery } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { GalleryClient } from "@/components/public/GalleryClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  return buildPageMetadata({
    pageKey: "gallery",
    locale: loc,
    fallbackTitle: "Historical Gallery — Mufti-Azam-e-Bihar",
    fallbackDescription:
      "Historical photographs, recent photographs, and archival scanned documents.",
    path: "gallery",
  });
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const items = await getPublishedGallery();

  return (
    <div>
      <PageHeader
        eyebrow={dict.gallery.eyebrow}
        title={dict.gallery.title}
        subtitle={dict.gallery.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        <GalleryClient locale={loc} dict={dict} items={items} />
      </div>
    </div>
  );
}

