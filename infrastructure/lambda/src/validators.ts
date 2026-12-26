import type { ArticleStatus } from "./types";

export const ALLOWED_IMAGE_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const DEFAULT_MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function sanitizeHtml(html: string): string {
  // Strip script/style/iframe/object/embed tags and inline event handlers
  return html
    .replace(/<\s*(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed)[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript\s*:/gi, "");
}

export interface ArticleInput {
  title: string;
  slug?: string;
  description?: string;
  content: string;
  featuredImage?: string;
  images?: string[];
  status?: ArticleStatus;
  publishedAt?: string | null;
}

export function validateArticleInput(
  raw: unknown,
  requireTitleAndContent: boolean
): { ok: true; data: Partial<ArticleInput> } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const obj = raw as Record<string, unknown>;
  const out: Partial<ArticleInput> = {};

  if (obj.title !== undefined) {
    if (typeof obj.title !== "string" || obj.title.trim().length < 2 || obj.title.trim().length > 220) {
      return { ok: false, error: "Title must be between 2 and 220 characters." };
    }
    out.title = obj.title.trim();
  } else if (requireTitleAndContent) {
    return { ok: false, error: "Title is required." };
  }

  if (obj.slug !== undefined) {
    if (typeof obj.slug !== "string") {
      return { ok: false, error: "Slug must be a string." };
    }
    const clean = slugify(obj.slug);
    if (clean.length > 180) {
      return { ok: false, error: "Slug exceeds 180 characters." };
    }
    if (clean) out.slug = clean;
  }

  if (obj.description !== undefined) {
    if (typeof obj.description !== "string" || obj.description.length > 1000) {
      return { ok: false, error: "Description must be under 1000 characters." };
    }
    out.description = obj.description.trim();
  }

  if (obj.content !== undefined) {
    if (typeof obj.content !== "string" || obj.content.trim().length < 1 || obj.content.length > 200000) {
      return { ok: false, error: "Content is required and must be under 200KB." };
    }
    out.content = sanitizeHtml(obj.content);
  } else if (requireTitleAndContent) {
    return { ok: false, error: "Content is required." };
  }

  if (obj.featuredImage !== undefined) {
    if (typeof obj.featuredImage !== "string" || obj.featuredImage.length > 1000) {
      return { ok: false, error: "featuredImage must be a valid URL string." };
    }
    out.featuredImage = obj.featuredImage.trim();
  }

  if (obj.images !== undefined) {
    if (
      !Array.isArray(obj.images) ||
      obj.images.length > 30 ||
      obj.images.some((item) => typeof item !== "string" || item.length > 1000)
    ) {
      return { ok: false, error: "images must be an array of at most 30 URL strings." };
    }
    out.images = obj.images.map((s) => s.trim()).filter(Boolean);
  }

  if (obj.status !== undefined) {
    if (obj.status !== "draft" && obj.status !== "published") {
      return { ok: false, error: "status must be 'draft' or 'published'." };
    }
    out.status = obj.status;
  }

  if (obj.publishedAt !== undefined) {
    if (obj.publishedAt === null || obj.publishedAt === "") {
      out.publishedAt = null;
    } else if (typeof obj.publishedAt === "string" && !Number.isNaN(Date.parse(obj.publishedAt))) {
      out.publishedAt = new Date(obj.publishedAt).toISOString();
    } else {
      return { ok: false, error: "publishedAt must be an ISO date string or null." };
    }
  }

  return { ok: true, data: out };
}

export function validateUploadRequest(
  raw: unknown,
  maxBytes = DEFAULT_MAX_IMAGE_BYTES
): { ok: true; contentType: string; extension: string; contentLength: number } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Upload request must be a JSON object." };
  }
  const obj = raw as Record<string, unknown>;
  const contentType = typeof obj.contentType === "string" ? obj.contentType.toLowerCase().trim() : "";
  const extension = ALLOWED_IMAGE_MIME_TYPES[contentType];
  if (!extension) {
    return {
      ok: false,
      error: "Unsupported image type. Allowed types: image/jpeg, image/png, image/webp.",
    };
  }

  const contentLength = typeof obj.contentLength === "number" ? obj.contentLength : NaN;
  if (!Number.isInteger(contentLength) || contentLength <= 0 || contentLength > maxBytes) {
    return {
      ok: false,
      error: `Image size must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))} MB.`,
    };
  }

  return { ok: true, contentType, extension, contentLength };
}

export interface FatwaInput {
  fatwaNumber: string;
  slug?: string;
  category?: string;
  questionTitleEn?: string;
  questionTitleUr?: string;
  questionTitleHi?: string;
  questionEn?: string;
  questionUr?: string;
  questionHi?: string;
  answerEn?: string;
  answerUr?: string;
  answerHi?: string;
  arabicReferences?: string;
  pdfUrl?: string;
  status?: ArticleStatus;
  featured?: boolean;
  publishedAt?: string | null;
}

export function validateFatwaInput(
  raw: unknown,
  requireCore: boolean
): { ok: true; data: Partial<FatwaInput> } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const obj = raw as Record<string, unknown>;
  const out: Partial<FatwaInput> = {};

  if (obj.fatwaNumber !== undefined) {
    if (typeof obj.fatwaNumber !== "string" || !obj.fatwaNumber.trim() || obj.fatwaNumber.length > 60) {
      return { ok: false, error: "Fatwa number is required (max 60 characters)." };
    }
    out.fatwaNumber = obj.fatwaNumber.trim();
  } else if (requireCore) {
    return { ok: false, error: "Fatwa number is required." };
  }

  if (obj.category !== undefined && typeof obj.category === "string") {
    out.category = obj.category.trim() || "general";
  }

  if (obj.slug !== undefined && typeof obj.slug === "string") {
    const clean = slugify(obj.slug);
    if (clean) out.slug = clean;
  }

  const textKeys = ["questionTitleEn", "questionTitleUr", "questionTitleHi", "pdfUrl"] as const;
  for (const k of textKeys) {
    if (typeof obj[k] === "string") {
      out[k] = (obj[k] as string).trim();
    }
  }

  const htmlKeys = [
    "questionEn",
    "questionUr",
    "questionHi",
    "answerEn",
    "answerUr",
    "answerHi",
    "arabicReferences",
  ] as const;
  for (const k of htmlKeys) {
    if (typeof obj[k] === "string") {
      out[k] = sanitizeHtml(obj[k] as string);
    }
  }

  if (requireCore) {
    const hasTitle = Boolean(out.questionTitleEn || out.questionTitleUr || out.questionTitleHi);
    const hasAnswer = Boolean(out.answerEn || out.answerUr || out.answerHi);
    if (!hasTitle || !hasAnswer) {
      return { ok: false, error: "Provide at least one question title and detailed answer." };
    }
  }

  if (obj.status !== undefined) {
    if (obj.status !== "draft" && obj.status !== "published") {
      return { ok: false, error: "status must be 'draft' or 'published'." };
    }
    out.status = obj.status;
  }

  if (typeof obj.featured === "boolean") {
    out.featured = obj.featured;
  }

  if (obj.publishedAt !== undefined) {
    if (obj.publishedAt === null || obj.publishedAt === "") {
      out.publishedAt = null;
    } else if (typeof obj.publishedAt === "string" && !Number.isNaN(Date.parse(obj.publishedAt))) {
      out.publishedAt = new Date(obj.publishedAt).toISOString();
    }
  }

  return { ok: true, data: out };
}
