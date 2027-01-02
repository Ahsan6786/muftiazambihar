import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { LOCALES } from "@/i18n/config";
import {
  db,
  fatwas,
  books,
  articles,
  speeches,
  seoMetadata,
} from "@/db";

export const dynamic = "force-static";

const STATIC_ROUTES = [
  "",
  "biography",
  "education",
  "teachers",
  "services",
  "fatwas",
  "books",
  "articles",
  "speeches",
  "achievements",
  "gallery",
  "contact",
];

function buildLocUrl(baseUrl: string, locale: string, routePath: string): string {
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  return clean ? `${baseUrl}/${locale}/${clean}/` : `${baseUrl}/${locale}/`;
}

function buildAlternates(baseUrl: string, routePath: string) {
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = buildLocUrl(baseUrl, loc, routePath);
  }
  return { languages };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://muftiazambihar.online"
  ).replace(/\/+$/, "");
  const entries: MetadataRoute.Sitemap = [];
  const noIndexPages = new Set<string>();
  const now = new Date();

  let fatwaRows: Array<{ slug: string; updatedAt: Date; noIndex: boolean }> = [];
  let bookRows: Array<{ slug: string; updatedAt: Date; noIndex: boolean }> = [];
  let articleRows: Array<{ slug: string; updatedAt: Date; noIndex: boolean }> = [];
  let speechRows: Array<{ slug: string; updatedAt: Date; noIndex: boolean }> = [];

  try {
    const seoRows = await db.select().from(seoMetadata);
    for (const row of seoRows) {
      if (row.noIndex) {
        noIndexPages.add(row.slug);
      }
    }

    [fatwaRows, bookRows, articleRows, speechRows] = await Promise.all([
      db
        .select({ slug: fatwas.slug, updatedAt: fatwas.updatedAt, noIndex: fatwas.noIndex })
        .from(fatwas)
        .where(eq(fatwas.status, "published")),
      db
        .select({ slug: books.slug, updatedAt: books.updatedAt, noIndex: books.noIndex })
        .from(books)
        .where(eq(books.status, "published")),
      db
        .select({ slug: articles.slug, updatedAt: articles.updatedAt, noIndex: articles.noIndex })
        .from(articles)
        .where(eq(articles.status, "published")),
      db
        .select({ slug: speeches.slug, updatedAt: speeches.updatedAt, noIndex: speeches.noIndex })
        .from(speeches)
        .where(eq(speeches.status, "published")),
    ]);
  } catch {
    // Fallback cleanly to core static routes if database is offline during build.
  }

  for (const route of STATIC_ROUTES) {
    if (noIndexPages.has(route)) continue;
    for (const locale of LOCALES) {
      entries.push({
        url: buildLocUrl(baseUrl, locale, route),
        lastModified: now,
        changeFrequency:
          route === "" || route === "fatwas" || route === "articles"
            ? "weekly"
            : "monthly",
        priority: route === "" ? 1.0 : route === "fatwas" || route === "biography" ? 0.9 : 0.8,
        alternates: buildAlternates(baseUrl, route),
      });
    }
  }

  for (const item of fatwaRows) {
    if (item.noIndex) continue;
    const path = `fatwas/${item.slug}`;
    for (const locale of LOCALES) {
      entries.push({
        url: buildLocUrl(baseUrl, locale, path),
        lastModified: item.updatedAt,
        changeFrequency: "monthly",
        priority: 0.75,
        alternates: buildAlternates(baseUrl, path),
      });
    }
  }

  for (const item of bookRows) {
    if (item.noIndex) continue;
    const path = `books/${item.slug}`;
    for (const locale of LOCALES) {
      entries.push({
        url: buildLocUrl(baseUrl, locale, path),
        lastModified: item.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: buildAlternates(baseUrl, path),
      });
    }
  }

  for (const item of articleRows) {
    if (item.noIndex) continue;
    const path = `articles/${item.slug}`;
    for (const locale of LOCALES) {
      entries.push({
        url: buildLocUrl(baseUrl, locale, path),
        lastModified: item.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: buildAlternates(baseUrl, path),
      });
    }
  }

  for (const item of speechRows) {
    if (item.noIndex) continue;
    const path = `speeches/${item.slug}`;
    for (const locale of LOCALES) {
      entries.push({
        url: buildLocUrl(baseUrl, locale, path),
        lastModified: item.updatedAt,
        changeFrequency: "monthly",
        priority: 0.65,
        alternates: buildAlternates(baseUrl, path),
      });
    }
  }

  return entries;
}
