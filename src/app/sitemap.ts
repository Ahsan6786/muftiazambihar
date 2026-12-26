import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/config";
import {
  getPublishedArticles,
  getPublishedBooks,
  getPublishedFatwas,
  getPublishedSpeeches,
} from "@/lib/queries";
import { db, seoMetadata } from "@/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticPaths = [
    "",
    "/biography",
    "/education",
    "/teachers",
    "/services",
    "/fatwas",
    "/books",
    "/articles",
    "/speeches",
    "/achievements",
    "/gallery",
    "/contact",
  ];

  const seoRows = await db.select().from(seoMetadata);
  const noIndexSlugs = new Set(
    seoRows.filter((r) => r.noIndex).map((r) => `/${r.slug}`.replace(/\/$/, ""))
  );

  const entries: MetadataRoute.Sitemap = [];

  for (const loc of LOCALES) {
    for (const p of staticPaths) {
      if (noIndexSlugs.has(p)) continue;
      entries.push({
        url: `${baseUrl}/${loc}${p}`,
        lastModified: new Date(),
        changeFrequency: p === "" || p === "/fatwas" ? "weekly" : "monthly",
        priority: p === "" ? 1.0 : 0.8,
      });
    }
  }

  const [fatwasList, booksList, articlesList, speechesList] = await Promise.all([
    getPublishedFatwas(),
    getPublishedBooks(),
    getPublishedArticles(),
    getPublishedSpeeches(),
  ]);

  for (const loc of LOCALES) {
    for (const f of fatwasList) {
      if (!f.noIndex) {
        entries.push({
          url: `${baseUrl}/${loc}/fatwas/${f.slug}`,
          lastModified: f.updatedAt,
          changeFrequency: "monthly",
          priority: 0.7,
        });
      }
    }
    for (const b of booksList) {
      if (!b.noIndex) {
        entries.push({
          url: `${baseUrl}/${loc}/books/${b.slug}`,
          lastModified: b.updatedAt,
          changeFrequency: "monthly",
          priority: 0.7,
        });
      }
    }
    for (const a of articlesList) {
      if (!a.noIndex) {
        entries.push({
          url: `${baseUrl}/${loc}/articles/${a.slug}`,
          lastModified: a.updatedAt,
          changeFrequency: "monthly",
          priority: 0.65,
        });
      }
    }
    for (const s of speechesList) {
      if (!s.noIndex) {
        entries.push({
          url: `${baseUrl}/${loc}/speeches/${s.slug}`,
          lastModified: s.updatedAt,
          changeFrequency: "monthly",
          priority: 0.65,
        });
      }
    }
  }

  return entries;
}

