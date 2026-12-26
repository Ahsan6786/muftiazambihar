import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { pickLocalized } from "@/i18n/utils";
import { getSeoForPage } from "./queries";

export async function buildPageMetadata(params: {
  pageKey: string;
  locale: Locale;
  fallbackTitle: string;
  fallbackDescription: string;
  path?: string;
}): Promise<Metadata> {
  const seo = await getSeoForPage(params.pageKey);
  const title = seo
    ? pickLocalized(seo as unknown as Record<string, unknown>, "metaTitle", params.locale) ||
      params.fallbackTitle
    : params.fallbackTitle;
  const description = seo
    ? pickLocalized(
        seo as unknown as Record<string, unknown>,
        "metaDescription",
        params.locale
      ) || params.fallbackDescription
    : params.fallbackDescription;

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const pathSuffix = params.path ? `/${params.path.replace(/^\//, "")}` : "";
  const canonicalUrl = `${baseUrl}/${params.locale}${pathSuffix}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: `${baseUrl}/en${pathSuffix}`,
        ur: `${baseUrl}/ur${pathSuffix}`,
        hi: `${baseUrl}/hi${pathSuffix}`,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      images: seo?.ogImageUrl ? [{ url: seo.ogImageUrl }] : undefined,
    },
    robots: seo?.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

