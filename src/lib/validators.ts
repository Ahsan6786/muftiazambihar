import { z } from "zod";

const statusSchema = z.enum(["draft", "published"]).default("draft");

export const loginSchema = z.object({
  email: z.string().trim().email().optional().or(z.literal("")),
  password: z.string().min(4).max(200),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40).optional().default(""),
  email: z
    .string()
    .trim()
    .email()
    .optional()
    .or(z.literal(""))
    .default(""),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(5).max(4000),
});

export const siteProfileSchema = z.object({
  fullNameEn: z.string().trim().min(2).max(200),
  fullNameUr: z.string().trim().max(200).default(""),
  fullNameHi: z.string().trim().max(200).default(""),
  honorificTitles: z
    .array(
      z.object({
        en: z.string().trim().min(1),
        ur: z.string().trim().default(""),
        hi: z.string().trim().default(""),
        note_en: z.string().trim().optional(),
        note_ur: z.string().trim().optional(),
        note_hi: z.string().trim().optional(),
      })
    )
    .default([]),
  heroSubtitleEn: z.string().trim().default(""),
  heroSubtitleUr: z.string().trim().default(""),
  heroSubtitleHi: z.string().trim().default(""),
  shortIntroEn: z.string().trim().default(""),
  shortIntroUr: z.string().trim().default(""),
  shortIntroHi: z.string().trim().default(""),
  portraitUrl: z.string().trim().default(""),
  phones: z.array(z.string().trim().min(3)).default([]),
  email: z.string().trim().default(""),
  officeAddressEn: z.string().trim().default(""),
  officeAddressUr: z.string().trim().default(""),
  officeAddressHi: z.string().trim().default(""),
  villageAddressEn: z.string().trim().default(""),
  villageAddressUr: z.string().trim().default(""),
  villageAddressHi: z.string().trim().default(""),
  officeHoursEn: z.string().trim().default(""),
  officeHoursUr: z.string().trim().default(""),
  officeHoursHi: z.string().trim().default(""),
  mapEmbedUrl: z.string().trim().default(""),
});

export const biographySchema = z.object({
  slug: z.string().trim().optional().default(""),
  titleEn: z.string().trim().default(""),
  titleUr: z.string().trim().default(""),
  titleHi: z.string().trim().default(""),
  periodLabel: z.string().trim().default(""),
  contentEn: z.string().default(""),
  contentUr: z.string().default(""),
  contentHi: z.string().default(""),
  imageUrl: z.string().trim().default(""),
  sortOrder: z.coerce.number().int().default(0),
  status: statusSchema,
  featured: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
});

export const educationSchema = z.object({
  slug: z.string().trim().optional().default(""),
  degreeEn: z.string().trim().default(""),
  degreeUr: z.string().trim().default(""),
  degreeHi: z.string().trim().default(""),
  institutionEn: z.string().trim().default(""),
  institutionUr: z.string().trim().default(""),
  institutionHi: z.string().trim().default(""),
  locationEn: z.string().trim().default(""),
  locationUr: z.string().trim().default(""),
  locationHi: z.string().trim().default(""),
  period: z.string().trim().default(""),
  descriptionEn: z.string().default(""),
  descriptionUr: z.string().default(""),
  descriptionHi: z.string().default(""),
  documentUrl: z.string().trim().default(""),
  sortOrder: z.coerce.number().int().default(0),
  status: statusSchema,
  featured: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
});

export const teacherSchema = z.object({
  slug: z.string().trim().optional().default(""),
  nameEn: z.string().trim().default(""),
  nameUr: z.string().trim().default(""),
  nameHi: z.string().trim().default(""),
  titleEn: z.string().trim().default(""),
  titleUr: z.string().trim().default(""),
  titleHi: z.string().trim().default(""),
  institutionEn: z.string().trim().default(""),
  institutionUr: z.string().trim().default(""),
  institutionHi: z.string().trim().default(""),
  locationEn: z.string().trim().default(""),
  locationUr: z.string().trim().default(""),
  locationHi: z.string().trim().default(""),
  bioEn: z.string().default(""),
  bioUr: z.string().default(""),
  bioHi: z.string().default(""),
  imageUrl: z.string().trim().default(""),
  sortOrder: z.coerce.number().int().default(0),
  status: statusSchema,
  featured: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
});

export const religiousServiceSchema = z.object({
  slug: z.string().trim().optional().default(""),
  titleEn: z.string().trim().default(""),
  titleUr: z.string().trim().default(""),
  titleHi: z.string().trim().default(""),
  periodLabel: z.string().trim().default(""),
  summaryEn: z.string().trim().default(""),
  summaryUr: z.string().trim().default(""),
  summaryHi: z.string().trim().default(""),
  contentEn: z.string().default(""),
  contentUr: z.string().default(""),
  contentHi: z.string().default(""),
  imageUrl: z.string().trim().default(""),
  sortOrder: z.coerce.number().int().default(0),
  status: statusSchema,
  featured: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
});

export const fatwaSchema = z.object({
  fatwaNumber: z.string().trim().min(1).max(60),
  slug: z.string().trim().optional().default(""),
  category: z.string().trim().min(1).default("general"),
  questionTitleEn: z.string().trim().default(""),
  questionTitleUr: z.string().trim().default(""),
  questionTitleHi: z.string().trim().default(""),
  questionEn: z.string().default(""),
  questionUr: z.string().default(""),
  questionHi: z.string().default(""),
  answerEn: z.string().default(""),
  answerUr: z.string().default(""),
  answerHi: z.string().default(""),
  arabicReferences: z.string().default(""),
  pdfUrl: z.string().trim().default(""),
  status: statusSchema,
  featured: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
  metaTitle: z.string().trim().default(""),
  metaDescription: z.string().trim().default(""),
  ogImage: z.string().trim().default(""),
  noIndex: z.boolean().default(false),
});

export const bookSchema = z.object({
  slug: z.string().trim().optional().default(""),
  titleEn: z.string().trim().default(""),
  titleUr: z.string().trim().default(""),
  titleHi: z.string().trim().default(""),
  subtitleEn: z.string().trim().default(""),
  subtitleUr: z.string().trim().default(""),
  subtitleHi: z.string().trim().default(""),
  volume: z.string().trim().default(""),
  language: z.string().trim().default("Urdu"),
  publicationYear: z.string().trim().default(""),
  publisher: z.string().trim().default(""),
  summaryEn: z.string().trim().default(""),
  summaryUr: z.string().trim().default(""),
  summaryHi: z.string().trim().default(""),
  descriptionEn: z.string().default(""),
  descriptionUr: z.string().default(""),
  descriptionHi: z.string().default(""),
  coverImageUrl: z.string().trim().default(""),
  pdfUrl: z.string().trim().default(""),
  status: statusSchema,
  featured: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
  metaTitle: z.string().trim().default(""),
  metaDescription: z.string().trim().default(""),
  ogImage: z.string().trim().default(""),
  noIndex: z.boolean().default(false),
});

export const articleSchema = z.object({
  slug: z.string().trim().optional().default(""),
  category: z.string().trim().default("islamic-jurisprudence"),
  titleEn: z.string().trim().default(""),
  titleUr: z.string().trim().default(""),
  titleHi: z.string().trim().default(""),
  excerptEn: z.string().trim().default(""),
  excerptUr: z.string().trim().default(""),
  excerptHi: z.string().trim().default(""),
  contentEn: z.string().default(""),
  contentUr: z.string().default(""),
  contentHi: z.string().default(""),
  coverImageUrl: z.string().trim().default(""),
  attachmentUrl: z.string().trim().default(""),
  status: statusSchema,
  featured: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
  metaTitle: z.string().trim().default(""),
  metaDescription: z.string().trim().default(""),
  ogImage: z.string().trim().default(""),
  noIndex: z.boolean().default(false),
});

export const speechSchema = z.object({
  slug: z.string().trim().optional().default(""),
  titleEn: z.string().trim().default(""),
  titleUr: z.string().trim().default(""),
  titleHi: z.string().trim().default(""),
  occasionEn: z.string().trim().default(""),
  occasionUr: z.string().trim().default(""),
  occasionHi: z.string().trim().default(""),
  locationEn: z.string().trim().default(""),
  locationUr: z.string().trim().default(""),
  locationHi: z.string().trim().default(""),
  descriptionEn: z.string().default(""),
  descriptionUr: z.string().default(""),
  descriptionHi: z.string().default(""),
  audioUrl: z.string().trim().default(""),
  videoUrl: z.string().trim().default(""),
  thumbnailUrl: z.string().trim().default(""),
  duration: z.string().trim().default(""),
  recordedDate: z.string().nullable().optional(),
  status: statusSchema,
  featured: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
  metaTitle: z.string().trim().default(""),
  metaDescription: z.string().trim().default(""),
  ogImage: z.string().trim().default(""),
  noIndex: z.boolean().default(false),
});

export const achievementSchema = z.object({
  slug: z.string().trim().optional().default(""),
  titleEn: z.string().trim().default(""),
  titleUr: z.string().trim().default(""),
  titleHi: z.string().trim().default(""),
  year: z.string().trim().default(""),
  awardedByEn: z.string().trim().default(""),
  awardedByUr: z.string().trim().default(""),
  awardedByHi: z.string().trim().default(""),
  descriptionEn: z.string().default(""),
  descriptionUr: z.string().default(""),
  descriptionHi: z.string().default(""),
  documentUrl: z.string().trim().default(""),
  sortOrder: z.coerce.number().int().default(0),
  status: statusSchema,
  featured: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
});

export const gallerySchema = z.object({
  slug: z.string().trim().optional().default(""),
  category: z
    .enum(["historical_photo", "recent_photo", "scanned_document"])
    .default("historical_photo"),
  titleEn: z.string().trim().default(""),
  titleUr: z.string().trim().default(""),
  titleHi: z.string().trim().default(""),
  captionEn: z.string().trim().default(""),
  captionUr: z.string().trim().default(""),
  captionHi: z.string().trim().default(""),
  year: z.string().trim().default(""),
  location: z.string().trim().default(""),
  imageUrl: z.string().trim().default(""),
  documentUrl: z.string().trim().default(""),
  sortOrder: z.coerce.number().int().default(0),
  status: statusSchema,
  featured: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
});

export const seoUpdateSchema = z.object({
  pageKey: z.string().trim().min(1),
  slug: z.string().trim().default(""),
  metaTitleEn: z.string().trim().default(""),
  metaTitleUr: z.string().trim().default(""),
  metaTitleHi: z.string().trim().default(""),
  metaDescriptionEn: z.string().trim().default(""),
  metaDescriptionUr: z.string().trim().default(""),
  metaDescriptionHi: z.string().trim().default(""),
  ogImageUrl: z.string().trim().default(""),
  noIndex: z.boolean().default(false),
});

export function resolvePublishedAt(
  status: "draft" | "published",
  publishedAtInput?: string | null
): Date | null {
  if (publishedAtInput) {
    const parsed = new Date(publishedAtInput);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return status === "published" ? new Date() : null;
}

