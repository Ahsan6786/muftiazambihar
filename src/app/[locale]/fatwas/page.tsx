import React from "react";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedFatwas } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { FatwaArchiveClient } from "@/components/public/FatwaArchiveClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  return buildPageMetadata({
    pageKey: "fatwas",
    locale: loc,
    fallbackTitle: "Fatwa Collection — Mufti-Azam-e-Bihar",
    fallbackDescription:
      "Searchable archive of Fatwas issued by Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
    path: "fatwas",
  });
}

export default async function FatwasPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; category?: string; number?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);

  const q = sp.q ?? "";
  const category = sp.category ?? "all";
  const number = sp.number ?? "";

  const fatwaList = await getPublishedFatwas({
    q,
    category,
    fatwaNumber: number,
  });

  return (
    <div>
      <PageHeader
        eyebrow={dict.fatwas.eyebrow}
        title={dict.fatwas.title}
        subtitle={dict.fatwas.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        <FatwaArchiveClient
          locale={loc}
          dict={dict}
          initialFatwas={fatwaList}
          initialQuery={q}
          initialCategory={category}
          initialNumber={number}
        />
      </div>
    </div>
  );
}

