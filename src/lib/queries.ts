import { and, asc, desc, eq, ilike, or } from "drizzle-orm";
import {
  db,
  siteProfile,
  biographySections,
  educations,
  teachers,
  religiousServices,
  fatwas,
  books,
  articles,
  speeches,
  achievements,
  galleryItems,
  seoMetadata,
} from "@/db";

export async function getSiteProfile() {
  const rows = await db.select().from(siteProfile).where(eq(siteProfile.id, 1)).limit(1);
  return rows[0] ?? null;
}

export async function getPublishedBiography() {
  return db
    .select()
    .from(biographySections)
    .where(eq(biographySections.status, "published"))
    .orderBy(asc(biographySections.sortOrder), desc(biographySections.publishedAt));
}

export async function getPublishedEducation() {
  return db
    .select()
    .from(educations)
    .where(eq(educations.status, "published"))
    .orderBy(asc(educations.sortOrder), desc(educations.publishedAt));
}

export async function getPublishedTeachers() {
  return db
    .select()
    .from(teachers)
    .where(eq(teachers.status, "published"))
    .orderBy(asc(teachers.sortOrder), desc(teachers.publishedAt));
}

export async function getPublishedServices() {
  return db
    .select()
    .from(religiousServices)
    .where(eq(religiousServices.status, "published"))
    .orderBy(asc(religiousServices.sortOrder), desc(religiousServices.publishedAt));
}

export async function getPublishedFatwas(filters?: {
  q?: string;
  category?: string;
  fatwaNumber?: string;
  limit?: number;
}) {
  const conditions = [eq(fatwas.status, "published")];

  if (filters?.category && filters.category !== "all") {
    conditions.push(eq(fatwas.category, filters.category));
  }

  if (filters?.fatwaNumber && filters.fatwaNumber.trim()) {
    conditions.push(ilike(fatwas.fatwaNumber, `%${filters.fatwaNumber.trim()}%`));
  }

  if (filters?.q && filters.q.trim()) {
    const term = `%${filters.q.trim()}%`;
    const searchCond = or(
      ilike(fatwas.fatwaNumber, term),
      ilike(fatwas.questionTitleEn, term),
      ilike(fatwas.questionTitleUr, term),
      ilike(fatwas.questionTitleHi, term),
      ilike(fatwas.questionEn, term),
      ilike(fatwas.questionUr, term),
      ilike(fatwas.questionHi, term),
      ilike(fatwas.arabicReferences, term)
    );
    if (searchCond) conditions.push(searchCond);
  }

  const baseQuery = db
    .select()
    .from(fatwas)
    .where(and(...conditions))
    .orderBy(desc(fatwas.featured), desc(fatwas.publishedAt), desc(fatwas.id));

  if (filters?.limit) {
    return baseQuery.limit(filters.limit);
  }
  return baseQuery;
}

export async function getPublishedFatwaBySlug(slug: string) {
  const rows = await db
    .select()
    .from(fatwas)
    .where(and(eq(fatwas.slug, slug), eq(fatwas.status, "published")))
    .limit(1);
  return rows[0] ?? null;
}

export async function getPublishedBooks(limit?: number) {
  const q = db
    .select()
    .from(books)
    .where(eq(books.status, "published"))
    .orderBy(desc(books.featured), desc(books.publishedAt), asc(books.id));
  return limit ? q.limit(limit) : q;
}

export async function getPublishedBookBySlug(slug: string) {
  const rows = await db
    .select()
    .from(books)
    .where(and(eq(books.slug, slug), eq(books.status, "published")))
    .limit(1);
  return rows[0] ?? null;
}

export async function getPublishedArticles(limit?: number) {
  const q = db
    .select()
    .from(articles)
    .where(eq(articles.status, "published"))
    .orderBy(desc(articles.featured), desc(articles.publishedAt), desc(articles.id));
  return limit ? q.limit(limit) : q;
}

export async function getPublishedArticleBySlug(slug: string) {
  const rows = await db
    .select()
    .from(articles)
    .where(and(eq(articles.slug, slug), eq(articles.status, "published")))
    .limit(1);
  return rows[0] ?? null;
}

export async function getPublishedSpeeches(limit?: number) {
  const q = db
    .select()
    .from(speeches)
    .where(eq(speeches.status, "published"))
    .orderBy(desc(speeches.featured), desc(speeches.publishedAt), desc(speeches.id));
  return limit ? q.limit(limit) : q;
}

export async function getPublishedSpeechBySlug(slug: string) {
  const rows = await db
    .select()
    .from(speeches)
    .where(and(eq(speeches.slug, slug), eq(speeches.status, "published")))
    .limit(1);
  return rows[0] ?? null;
}

export async function getPublishedAchievements() {
  return db
    .select()
    .from(achievements)
    .where(eq(achievements.status, "published"))
    .orderBy(asc(achievements.sortOrder), desc(achievements.publishedAt));
}

export async function getPublishedGallery(limit?: number) {
  const q = db
    .select()
    .from(galleryItems)
    .where(eq(galleryItems.status, "published"))
    .orderBy(
      desc(galleryItems.featured),
      asc(galleryItems.sortOrder),
      desc(galleryItems.publishedAt)
    );
  return limit ? q.limit(limit) : q;
}

export async function getSeoForPage(pageKey: string) {
  const rows = await db
    .select()
    .from(seoMetadata)
    .where(eq(seoMetadata.pageKey, pageKey))
    .limit(1);
  return rows[0] ?? null;
}

