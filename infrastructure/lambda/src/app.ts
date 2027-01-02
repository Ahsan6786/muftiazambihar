import crypto from "node:crypto";
import {
  buildClearSessionCookie,
  buildSessionCookie,
  extractSessionToken,
  signSessionToken,
  verifyAdminPassword,
  verifySessionToken,
} from "./auth";
import type {
  ArticleRecord,
  ContactInquiryRecord,
  ContentStore,
  FatwaRecord,
  LambdaHttpEvent,
  LambdaHttpResponse,
  SecretProvider,
  SiteConfigRecord,
  UploadUrlSigner,
} from "./types";
import {
  slugify,
  validateArticleInput,
  validateFatwaInput,
  validateUploadRequest,
} from "./validators";

export interface AppDependencies {
  store: ContentStore;
  secrets: SecretProvider;
  signer: UploadUrlSigner;
  allowedOrigin: string;
  maxImageBytes?: number;
}

const LOGIN_WINDOW_SECONDS = 900; // 15 min
const LOGIN_MAX_ATTEMPTS = 10;

function resolveAllowedOrigin(
  allowedOriginConfig: string,
  requestOrigin?: string
): string {
  const candidates = allowedOriginConfig
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (candidates.length === 0) {
    candidates.push("https://muftiazambihar.online");
  }
  const normalizedRequest = requestOrigin?.trim().replace(/\/+$/, "");
  if (normalizedRequest) {
    const matched = candidates.find(
      (origin) => origin.replace(/\/+$/, "") === normalizedRequest
    );
    if (matched) return matched;
  }
  return candidates[0];
}

function buildJsonResponse(
  statusCode: number,
  body: unknown,
  allowedOrigin: string,
  cookies?: string[]
): LambdaHttpResponse {
  return {
    statusCode,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": allowedOrigin,
      "access-control-allow-credentials": "true",
      "access-control-allow-methods": "GET,POST,PATCH,PUT,DELETE,OPTIONS",
      "access-control-allow-headers": "Content-Type,Authorization",
      vary: "Origin",
      "x-content-type-options": "nosniff",
      "cache-control": "no-store",
    },
    ...(cookies && cookies.length > 0 ? { cookies } : {}),
    body: JSON.stringify(body),
  };
}

function parseJsonBody(event: LambdaHttpEvent): unknown {
  if (!event.body) return null;
  const raw = event.isBase64Encoded
    ? Buffer.from(event.body, "base64").toString("utf8")
    : event.body;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function createApp(deps: AppDependencies) {
  const { store, secrets, signer, allowedOrigin, maxImageBytes = 5 * 1024 * 1024 } = deps;

  async function requireAdmin(event: LambdaHttpEvent): Promise<boolean> {
    const token = extractSessionToken(event.headers ?? {}, event.cookies);
    if (!token) return false;
    const { sessionSecret } = await secrets.getSecrets();
    return Boolean(verifySessionToken(token, sessionSecret));
  }

  return async function handle(event: LambdaHttpEvent): Promise<LambdaHttpResponse> {
    const method = (event.requestContext?.http?.method ?? "GET").toUpperCase();
    const path = (event.rawPath || event.requestContext?.http?.path || "/").replace(/\/+$/, "") || "/";
    const sourceIp = event.requestContext?.http?.sourceIp || "unknown";
    const requestOrigin = event.headers?.origin || event.headers?.Origin;
    const activeOrigin = resolveAllowedOrigin(allowedOrigin, requestOrigin);
    const jsonResponse = (
      statusCode: number,
      body: unknown,
      _origin?: string,
      cookies?: string[]
    ) => buildJsonResponse(statusCode, body, activeOrigin, cookies);

    if (method === "OPTIONS") {
      return jsonResponse(204, {}, allowedOrigin);
    }

    try {
      // Health check
      if (method === "GET" && path === "/api/health") {
        return jsonResponse(200, { ok: true, service: "mufti-azam-bihar-api" }, allowedOrigin);
      }

      // 1. Single-password admin authentication
      if (method === "POST" && path === "/api/auth/login") {
        const attempts = await store.incrementLoginAttempt(sourceIp, LOGIN_WINDOW_SECONDS);
        if (attempts > LOGIN_MAX_ATTEMPTS) {
          return jsonResponse(
            429,
            { error: "Too many login attempts. Please try again in 15 minutes." },
            allowedOrigin
          );
        }

        const body = parseJsonBody(event) as { password?: unknown } | null;
        const password = typeof body?.password === "string" ? body.password : "";
        if (!password) {
          return jsonResponse(400, { error: "Password is required." }, allowedOrigin);
        }

        const { adminPasswordHash, sessionSecret } = await secrets.getSecrets();
        if (!verifyAdminPassword(password, adminPasswordHash)) {
          return jsonResponse(401, { error: "Incorrect password." }, allowedOrigin);
        }

        await store.resetLoginAttempts(sourceIp);
        const token = signSessionToken(sessionSecret);
        return jsonResponse(
          200,
          { authenticated: true, token },
          allowedOrigin,
          [buildSessionCookie(token, allowedOrigin.startsWith("https://"))]
        );
      }

      if (method === "POST" && path === "/api/auth/logout") {
        return jsonResponse(
          200,
          { authenticated: false },
          allowedOrigin,
          [buildClearSessionCookie(allowedOrigin.startsWith("https://"))]
        );
      }

      if (method === "GET" && path === "/api/auth/me") {
        const ok = await requireAdmin(event);
        if (!ok) return jsonResponse(401, { authenticated: false }, allowedOrigin);
        return jsonResponse(200, { authenticated: true, role: "admin" }, allowedOrigin);
      }

      // 2. Public Website Content Routes
      if (method === "GET" && path === "/api/articles") {
        const items = await store.listArticlesByStatus("published", 50);
        return jsonResponse(200, { items }, allowedOrigin);
      }

      if (method === "GET" && path.startsWith("/api/articles/")) {
        const slug = decodeURIComponent(path.slice("/api/articles/".length));
        const item = await store.getArticleBySlug(slug);
        if (!item || item.status !== "published") {
          return jsonResponse(404, { error: "Article not found." }, allowedOrigin);
        }
        return jsonResponse(200, { item }, allowedOrigin);
      }

      if (method === "GET" && path === "/api/site") {
        const config = await store.getSiteConfig();
        return jsonResponse(200, { config }, allowedOrigin);
      }

      if (method === "GET" && path === "/api/fatwas" && store.listFatwasByStatus) {
        const qs = event.queryStringParameters ?? {};
        const all = await store.listFatwasByStatus("published", 200);
        const q = (qs.q || "").trim().toLowerCase();
        const cat = (qs.category || "all").trim();
        const num = (qs.number || "").trim().toLowerCase();
        const limit = qs.limit ? Math.min(200, Math.max(1, Number(qs.limit))) : 200;

        const filtered = all.filter((f) => {
          if (cat !== "all" && f.category !== cat) return false;
          if (num && !f.fatwaNumber.toLowerCase().includes(num)) return false;
          if (q) {
            const hay = [
              f.fatwaNumber,
              f.questionTitleEn,
              f.questionTitleUr,
              f.questionTitleHi,
              f.questionEn,
              f.questionUr,
              f.questionHi,
            ]
              .join(" ")
              .toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        return jsonResponse(200, { items: filtered.slice(0, limit) }, allowedOrigin);
      }

      if (method === "GET" && path.startsWith("/api/fatwas/") && store.getFatwaBySlug) {
        const slug = decodeURIComponent(path.slice("/api/fatwas/".length));
        const item = await store.getFatwaBySlug(slug);
        if (!item || item.status !== "published") {
          return jsonResponse(404, { error: "Fatwa not found." }, allowedOrigin);
        }
        return jsonResponse(200, { item }, allowedOrigin);
      }

      if (method === "POST" && path === "/api/contact" && store.saveInquiry) {
        const body = parseJsonBody(event) as Record<string, unknown> | null;
        const name = typeof body?.name === "string" ? body.name.trim() : "";
        const subject = typeof body?.subject === "string" ? body.subject.trim() : "";
        const message = typeof body?.message === "string" ? body.message.trim() : "";
        const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
        const email = typeof body?.email === "string" ? body.email.trim() : "";

        if (name.length < 2 || subject.length < 2 || message.length < 5) {
          return jsonResponse(
            400,
            { error: "Please provide valid name, subject, and message." },
            allowedOrigin
          );
        }

        const inquiry: ContactInquiryRecord = {
          id: crypto.randomUUID(),
          name,
          phone,
          email,
          subject,
          message,
          createdAt: new Date().toISOString(),
        };
        await store.saveInquiry(inquiry);
        return jsonResponse(201, { submitted: true, id: inquiry.id }, allowedOrigin);
      }

      // 3. Protected Admin Routes
      if (path.startsWith("/api/admin/")) {
        const ok = await requireAdmin(event);
        if (!ok) {
          return jsonResponse(401, { error: "Unauthorized" }, allowedOrigin);
        }

        // List all (published + drafts) for admin panel
        if (method === "GET" && path === "/api/admin/articles") {
          const [published, drafts] = await Promise.all([
            store.listArticlesByStatus("published", 100),
            store.listArticlesByStatus("draft", 100),
          ]);
          const items = [...drafts, ...published].sort((a, b) =>
            b.updatedAt.localeCompare(a.updatedAt)
          );
          return jsonResponse(200, { items }, allowedOrigin);
        }

        // Preview / inspect single article (draft or published) by ID
        if (method === "GET" && path.startsWith("/api/admin/articles/")) {
          const id = decodeURIComponent(path.slice("/api/admin/articles/".length));
          const item = await store.getArticleById(id);
          if (!item) {
            return jsonResponse(404, { error: "Article not found." }, allowedOrigin);
          }
          return jsonResponse(200, { item }, allowedOrigin);
        }

        // Add new article
        if (method === "POST" && path === "/api/admin/articles") {
          const validation = validateArticleInput(parseJsonBody(event), true);
          if (!validation.ok) {
            return jsonResponse(400, { error: validation.error }, allowedOrigin);
          }
          const d = validation.data;
          const now = new Date().toISOString();
          const id = crypto.randomUUID();
          const baseSlug = d.slug || slugify(d.title!) || `article-${id.slice(0, 8)}`;
          const existingSlug = await store.getArticleBySlug(baseSlug);
          const slug = existingSlug ? `${baseSlug}-${id.slice(0, 6)}` : baseSlug;
          const status = d.status ?? "draft";
          const publishedAt =
            status === "published" ? d.publishedAt ?? now : d.publishedAt ?? null;

          const article: ArticleRecord = {
            id,
            title: d.title!,
            slug,
            description: d.description ?? "",
            content: d.content!,
            featuredImage: d.featuredImage ?? "",
            images: d.images ?? [],
            status,
            createdAt: now,
            updatedAt: now,
            publishedAt,
          };

          await store.saveArticle(article);
          return jsonResponse(201, { item: article }, allowedOrigin);
        }

        // Edit / Publish / Unpublish article
        if (method === "PATCH" && path.startsWith("/api/admin/articles/")) {
          const id = decodeURIComponent(path.slice("/api/admin/articles/".length));
          const existing = await store.getArticleById(id);
          if (!existing) {
            return jsonResponse(404, { error: "Article not found." }, allowedOrigin);
          }
          const validation = validateArticleInput(parseJsonBody(event), false);
          if (!validation.ok) {
            return jsonResponse(400, { error: validation.error }, allowedOrigin);
          }
          const d = validation.data;
          const now = new Date().toISOString();

          let nextSlug = existing.slug;
          if (d.slug && d.slug !== existing.slug) {
            const conflict = await store.getArticleBySlug(d.slug);
            if (conflict && conflict.id !== existing.id) {
              return jsonResponse(409, { error: "Slug already in use." }, allowedOrigin);
            }
            nextSlug = d.slug;
          }

          const nextStatus = d.status ?? existing.status;
          const nextPublishedAt =
            d.publishedAt !== undefined
              ? d.publishedAt
              : nextStatus === "published" && !existing.publishedAt
                ? now
                : existing.publishedAt;

          const updated: ArticleRecord = {
            ...existing,
            title: d.title ?? existing.title,
            slug: nextSlug,
            description: d.description ?? existing.description,
            content: d.content ?? existing.content,
            featuredImage: d.featuredImage ?? existing.featuredImage,
            images: d.images ?? existing.images,
            status: nextStatus,
            publishedAt: nextPublishedAt,
            updatedAt: now,
          };

          await store.saveArticle(updated, existing.slug);
          return jsonResponse(200, { item: updated }, allowedOrigin);
        }

        // Delete article
        if (method === "DELETE" && path.startsWith("/api/admin/articles/")) {
          const id = decodeURIComponent(path.slice("/api/admin/articles/".length));
          const existing = await store.getArticleById(id);
          if (!existing) {
            return jsonResponse(404, { error: "Article not found." }, allowedOrigin);
          }
          await store.deleteArticle(existing);
          return jsonResponse(200, { deleted: true, id }, allowedOrigin);
        }

        // Generate presigned S3 upload URL for validated image upload
        if (method === "POST" && path === "/api/admin/upload-url") {
          const check = validateUploadRequest(parseJsonBody(event), maxImageBytes);
          if (!check.ok) {
            return jsonResponse(400, { error: check.error }, allowedOrigin);
          }

          const now = new Date();
          const year = now.getUTCFullYear();
          const month = String(now.getUTCMonth() + 1).padStart(2, "0");
          const uniqueId = crypto.randomUUID();
          const key = `public/articles/${year}/${month}/${uniqueId}.${check.extension}`;

          const signed = await signer.createPresignedPutUrl({
            key,
            contentType: check.contentType,
            contentLength: check.contentLength,
            expiresInSeconds: 120,
          });

          return jsonResponse(
            200,
            {
              key,
              uploadUrl: signed.uploadUrl,
              publicUrl: signed.publicUrl,
              expiresInSeconds: 120,
            },
            allowedOrigin
          );
        }

        // Update site config/profile
        if (method === "PATCH" && path === "/api/admin/site") {
          const body = parseJsonBody(event) as Partial<SiteConfigRecord> | null;
          if (!body || typeof body !== "object") {
            return jsonResponse(400, { error: "Invalid site config payload." }, allowedOrigin);
          }
          const existing = (await store.getSiteConfig()) ?? {
            siteTitle: "",
            subtitle: "",
            contactPhones: [],
            officeAddress: "",
            villageAddress: "",
            updatedAt: new Date().toISOString(),
          };
          const next: SiteConfigRecord = {
            siteTitle: typeof body.siteTitle === "string" ? body.siteTitle.trim() : existing.siteTitle,
            subtitle: typeof body.subtitle === "string" ? body.subtitle.trim() : existing.subtitle,
            contactPhones: Array.isArray(body.contactPhones)
              ? body.contactPhones.filter((p): p is string => typeof p === "string")
              : existing.contactPhones,
            officeAddress:
              typeof body.officeAddress === "string" ? body.officeAddress.trim() : existing.officeAddress,
            villageAddress:
              typeof body.villageAddress === "string" ? body.villageAddress.trim() : existing.villageAddress,
            updatedAt: new Date().toISOString(),
          };
          await store.saveSiteConfig(next);
          return jsonResponse(200, { config: next }, allowedOrigin);
        }

        // Fatwa CRUD endpoints for Admin Panel
        if (method === "GET" && path === "/api/admin/fatwas" && store.listFatwasByStatus) {
          const [published, drafts] = await Promise.all([
            store.listFatwasByStatus("published", 100),
            store.listFatwasByStatus("draft", 100),
          ]);
          const items = [...drafts, ...published].sort((a, b) =>
            b.updatedAt.localeCompare(a.updatedAt)
          );
          return jsonResponse(200, { items }, allowedOrigin);
        }

        if (method === "GET" && path.startsWith("/api/admin/fatwas/") && store.getFatwaById) {
          const id = decodeURIComponent(path.slice("/api/admin/fatwas/".length));
          const item = await store.getFatwaById(id);
          if (!item) return jsonResponse(404, { error: "Fatwa not found." }, allowedOrigin);
          return jsonResponse(200, { item }, allowedOrigin);
        }

        if (method === "POST" && path === "/api/admin/fatwas" && store.saveFatwa) {
          const validation = validateFatwaInput(parseJsonBody(event), true);
          if (!validation.ok) return jsonResponse(400, { error: validation.error }, allowedOrigin);
          const d = validation.data;
          const now = new Date().toISOString();
          const id = crypto.randomUUID();
          const titleSrc = d.questionTitleEn || d.questionTitleUr || d.questionTitleHi || "verdict";
          const baseSlug = d.slug || slugify(`fatwa-${d.fatwaNumber}-${titleSrc}`) || `fatwa-${id.slice(0, 8)}`;
          const existingSlug = store.getFatwaBySlug ? await store.getFatwaBySlug(baseSlug) : null;
          const slug = existingSlug ? `${baseSlug}-${id.slice(0, 6)}` : baseSlug;
          const status = d.status ?? "draft";
          const fatwa: FatwaRecord = {
            id,
            fatwaNumber: d.fatwaNumber!,
            slug,
            category: d.category ?? "general",
            questionTitleEn: d.questionTitleEn ?? "",
            questionTitleUr: d.questionTitleUr ?? "",
            questionTitleHi: d.questionTitleHi ?? "",
            questionEn: d.questionEn ?? "",
            questionUr: d.questionUr ?? "",
            questionHi: d.questionHi ?? "",
            answerEn: d.answerEn ?? "",
            answerUr: d.answerUr ?? "",
            answerHi: d.answerHi ?? "",
            arabicReferences: d.arabicReferences ?? "",
            pdfUrl: d.pdfUrl ?? "",
            status,
            featured: Boolean(d.featured),
            createdAt: now,
            updatedAt: now,
            publishedAt: status === "published" ? d.publishedAt ?? now : d.publishedAt ?? null,
          };
          await store.saveFatwa(fatwa);
          return jsonResponse(201, { item: fatwa }, allowedOrigin);
        }

        if (method === "PATCH" && path.startsWith("/api/admin/fatwas/") && store.getFatwaById && store.saveFatwa) {
          const id = decodeURIComponent(path.slice("/api/admin/fatwas/".length));
          const existing = await store.getFatwaById(id);
          if (!existing) return jsonResponse(404, { error: "Fatwa not found." }, allowedOrigin);
          const validation = validateFatwaInput(parseJsonBody(event), false);
          if (!validation.ok) return jsonResponse(400, { error: validation.error }, allowedOrigin);
          const d = validation.data;
          const now = new Date().toISOString();
          const nextStatus = d.status ?? existing.status;
          const nextPublishedAt =
            d.publishedAt !== undefined
              ? d.publishedAt
              : nextStatus === "published" && !existing.publishedAt
                ? now
                : existing.publishedAt;
          const updated: FatwaRecord = {
            ...existing,
            fatwaNumber: d.fatwaNumber ?? existing.fatwaNumber,
            category: d.category ?? existing.category,
            questionTitleEn: d.questionTitleEn ?? existing.questionTitleEn,
            questionTitleUr: d.questionTitleUr ?? existing.questionTitleUr,
            questionTitleHi: d.questionTitleHi ?? existing.questionTitleHi,
            questionEn: d.questionEn ?? existing.questionEn,
            questionUr: d.questionUr ?? existing.questionUr,
            questionHi: d.questionHi ?? existing.questionHi,
            answerEn: d.answerEn ?? existing.answerEn,
            answerUr: d.answerUr ?? existing.answerUr,
            answerHi: d.answerHi ?? existing.answerHi,
            arabicReferences: d.arabicReferences ?? existing.arabicReferences,
            pdfUrl: d.pdfUrl ?? existing.pdfUrl,
            featured: d.featured ?? existing.featured,
            status: nextStatus,
            publishedAt: nextPublishedAt,
            updatedAt: now,
          };
          await store.saveFatwa(updated, existing.slug);
          return jsonResponse(200, { item: updated }, allowedOrigin);
        }

        if (method === "DELETE" && path.startsWith("/api/admin/fatwas/") && store.getFatwaById && store.deleteFatwa) {
          const id = decodeURIComponent(path.slice("/api/admin/fatwas/".length));
          const existing = await store.getFatwaById(id);
          if (!existing) return jsonResponse(404, { error: "Fatwa not found." }, allowedOrigin);
          await store.deleteFatwa(existing);
          return jsonResponse(200, { deleted: true, id }, allowedOrigin);
        }

        if (method === "GET" && path === "/api/admin/inquiries" && store.listInquiries) {
          const items = await store.listInquiries(100);
          return jsonResponse(200, { items }, allowedOrigin);
        }
      }

      return jsonResponse(404, { error: "Route not found." }, allowedOrigin);
    } catch (err) {
      console.error("Unhandled Lambda error:", err);
      return jsonResponse(500, { error: "Internal server error." }, allowedOrigin);
    }
  };
}
