# AWS Architecture & Website Compatibility Report (`ap-south-1` Mumbai)

## 1. Inspection of Existing Website

| Aspect | Observed Implementation |
| --- | --- |
| **Framework & Runtime** | Next.js `16.4.6` (App Router), React `19.3.0`, TypeScript `5`, Tailwind CSS v4 (`@tailwindcss/postcss`) |
| **Database & ORM** | PostgreSQL (`pg`) via Drizzle ORM (`drizzle-orm`) in `src/db/schema.ts` |
| **Rendering Mode** | Server-Side Rendering (`export const dynamic = "force-dynamic"` in `src/app/[locale]/layout.tsx`), Server Components querying PostgreSQL directly (`src/lib/queries.ts`), `await headers()` in `src/app/layout.tsx` |
| **Request Routing** | `src/proxy.ts` intercepts bare routes (`/`, `/biography`, `/fatwas`, etc.), sets `x-locale` header and `NEXT_LOCALE` cookie, and redirects to `/${locale}` (`en`, `ur`, `hi`) |
| **Existing Routes** | Public: `/[locale]` (`en`, `ur`, `hi`) with subpages `biography`, `education`, `teachers`, `services`, `fatwas`, `fatwas/[slug]`, `books`, `books/[slug]`, `articles`, `articles/[slug]`, `speeches`, `speeches/[slug]`, `achievements`, `gallery`, `contact`, plus `/offline`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`. Admin: `/admin/login`, `/admin`, and section pages (`/admin/{fatwas,articles,books,speeches,gallery,achievements,biography,education,teachers,services,contact,media,seo}`). API: `/api/auth/*`, `/api/admin/*`, `/api/contact`, `/api/fatwas`, `/api/uploads/[...path]` |
| **Media & Assets** | Curated public assets in `public/media/` (`*.webp` + `vid-1.mp4`) and `public/icons/*.png`; admin uploads stored locally under `storage/uploads/` (`src/lib/storage.ts`, converted to WebP via `sharp`) or optional Cloudinary |
| **Existing Admin Panel** | Already built with single-password login (`/admin/login`), auto-save drafts, TipTap rich text editor (`en`/`ur`/`hi`), and full CRUD endpoints |
| **Static Export Support (`output: "export"`)** | **Not directly compatible as-is.** `next.config.ts` sets `images: { unoptimized: true }` and `headers()`, not `output: "export"` |

---

## 2. Compatibility Assessment for S3 + Lambda + API Gateway + DynamoDB

Because **EC2, RDS, Docker, Kubernetes, and CloudFront are excluded**, the existing PostgreSQL + SSR Next.js codebase cannot be uploaded verbatim to S3 static hosting without changes:

1. **PostgreSQL & Local Disk Uploads (`src/db/*`, `src/lib/storage.ts`)** cannot run inside S3 or a zero-RDS Lambda stack. Data must be persisted in **DynamoDB** and media in **S3** via presigned `PUT` URLs.
2. **Next.js SSR (`headers()` in `src/app/layout.tsx`, `src/proxy.ts`, `force-dynamic`, `src/app/api/*`)** will fail `next build` if `output: "export"` is turned on without refactoring.
3. **Newly Published Content Visibility on S3**: Pure static HTML cannot reflect a newly published article from the Admin Panel without either:
   - **Recommended Pattern (Matches Target Stack: S3 Frontend + API Gateway + Lambda + DynamoDB)**: Build the Next.js/React frontend as a static bundle (`output: "export"`) that fetches live articles and site content dynamically from the **API Gateway HTTP API -> Lambda -> DynamoDB** endpoint (using client-side query/hash routes such as `/articles?slug=...` and `/admin/preview?id=...`), while replacing `src/proxy.ts` with static `/en/`, `/ur/`, `/hi/` directories and a lightweight client root redirect in `/index.html`.
   - **Minimum-Cost SSR Alternative on AWS (No RDS, No EC2, No Docker)**: Package a standalone Next.js SSR handler inside a single `arm64` **AWS Lambda** fronted by **API Gateway HTTP API** with `_next/static/*` and `media/*` in S3 (estimated cost `~₹30–₹150/month`, still well under ₹500/month, though still requiring migration from local PostgreSQL to DynamoDB since RDS/EC2 are excluded).

---

## 3. Target Serverless Architecture

```text
User Browser / Nana's Admin Browser
   │
   ├── Static Pages & UI Assets ──► Amazon S3 (Frontend Bucket)
   │                                  [HTTP Website Endpoint, or fronted by HTTPS Proxy / API GW]
   │
   ├── Public & Admin API Calls ──► Amazon API Gateway HTTP API (v2) [Native HTTPS + Throttling]
   │                                  │
   │                                  ▼
   │                                AWS Lambda (Node.js 20, arm64, 256 MB, 0 npm deps)
   │                                  ├── Reads scrypt hash + HMAC secret ──► SSM Parameter Store (SecureString)
   │                                  ├── Reads/Writes content & rate-limits ─► Amazon DynamoDB (On-Demand)
   │                                  ├── Generates presigned PUT URLs ──────► Amazon S3 (Media Bucket)
   │                                  └── Writes errors/audit logs (7d TTL) ──► CloudWatch Logs
   │
   └── Direct Image Upload/Read ──► Amazon S3 Media Bucket [Native HTTPS *.s3.ap-south-1.amazonaws.com]
                                      - Private admin presigned PUT upload (JPG/PNG/WebP <= 5 MB)
                                      - Public GetObject restricted strictly to /public/* prefix
```

### Core AWS Services (`ap-south-1` Mumbai)

| Component | Service & Configuration | Purpose |
| --- | --- | --- |
| **Frontend Hosting** | S3 Standard (`muftiazambihar-frontend-597437436068`) | Hosts compiled static HTML/CSS/JS bundles (`index.html`, `404.html`) |
| **Media Storage** | S3 Standard (`muftiazambihar-media-597437436068`) | Stores uploaded article images under `/public/articles/YYYY/MM/<uuid>.<ext>` |
| **API Layer** | API Gateway HTTP API v2 (`muftiazambihar-api`) | Native HTTPS endpoint with CORS and route throttling (`25 req/s`, burst `50`) |
| **Backend Compute** | AWS Lambda (`muftiazambihar-api`, `nodejs20.x`, `arm64`, 256 MB, 10s timeout) | Zero-dependency TypeScript API (`infrastructure/lambda/`) handling auth, articles, and S3 presigning |
| **Database** | DynamoDB On-Demand (`muftiazambihar-content`) | Single-table store (`PK`, `SK`, `GSI1`, `ttl` enabled) |
| **Secrets** | SSM Parameter Store (`SecureString`: `/muftiazambihar/admin/password-hash`, `/muftiazambihar/admin/session-secret`) | Stores salted `scrypt` hash of admin password + 32-byte HMAC session signing key |
| **Monitoring & Guardrails** | CloudWatch Logs (`/aws/lambda/muftiazambihar-api`, 7-day retention) + AWS Budgets (`muftiazambihar-monthly-budget`, `$5/mo`) | Controlled log costs + proactive 50% / 80% / 100% spend alerts |

---

## 4. DynamoDB Single-Table Schema

Table: `muftiazambihar-content` (`PAY_PER_REQUEST`, 1 GSI `GSI1`, TTL attribute `ttl`)

| Entity | `PK` | `SK` | `GSI1PK` | `GSI1SK` | Purpose |
| --- | --- | --- | --- | --- | --- |
| **Article** | `ARTICLE#<id>` | `META` | `ARTICLE#STATUS#<draft\|published>` | `<publishedAt\|updatedAt>#<id>` | Stores `id`, `title`, `slug`, `description`, `content`, `featuredImage`, `images`, `status`, `createdAt`, `updatedAt`, `publishedAt` |
| **Slug Index** | `SLUG#<slug>` | `META` | — | — | O(1) lookup and uniqueness check by slug |
| **Site Config** | `CONFIG#SITE` | `META` | — | — | Editable site title, subtitle, addresses, phone numbers |
| **Login Rate Limit** | `RATELIMIT#<ip>` | `LOGIN` | — | — | Enforces 10 attempts / 15 min; auto-deleted by DynamoDB TTL (`₹0` cleanup) |

---

## 5. Single-Password Authentication Flow

1. Admin enters the single password on `/admin/login` (zero email/username/registration fields).
2. Browser sends `POST /api/auth/login` over HTTPS to API Gateway -> Lambda.
3. Lambda increments `RATELIMIT#<ip>` in DynamoDB; if `> 10` attempts within 15 minutes, returns `HTTP 429`.
4. Lambda fetches `/muftiazambihar/admin/password-hash` and `/muftiazambihar/admin/session-secret` from SSM (`WithDecryption: true`, cached in memory for 5 minutes).
5. Lambda verifies the submitted password using constant-time `crypto.scryptSync` + `crypto.timingSafeEqual`.
6. On success, Lambda signs an HMAC-SHA256 7-day session token and sets an `HttpOnly; SameSite=Lax; Secure` cookie (and returns the token for cross-origin API Gateway bearer requests).
7. Every `/api/admin/*` route validates the HMAC token signature and expiration before touching DynamoDB or issuing S3 presigned URLs.

---

## 6. HTTPS & Custom Domain Evaluation (Without CloudFront)

> **Critical Technical Fact:** Amazon S3 static website endpoints (`<bucket>.s3-website.ap-south-1.amazonaws.com`) support **HTTP only** and **cannot terminate SSL/TLS (HTTPS)** for a custom domain directly.

Without CloudFront, three compliant options exist:

1. **Recommended Zero-Cost AWS-Compatible Option: Cloudflare Free Plan DNS/Proxy (`₹0/month`)**
   - Point your existing domain's nameservers to Cloudflare Free Plan.
   - Cloudflare terminates HTTPS (`https://yourdomain.com`) with free Universal SSL at the edge and proxies root/page traffic to S3 (`SSL Flexible` for S3 HTTP website endpoint), while API calls go straight to API Gateway HTTP API (`Full (Strict)` HTTPS with free ACM certificate) and images load directly over native S3 HTTPS (`https://<media-bucket>.s3.ap-south-1.amazonaws.com/...`).
   - **Trade-off:** Edge-to-S3 hop for static HTML uses HTTP behind Cloudflare's proxy.
2. **100% Pure-AWS End-to-End HTTPS Option: API Gateway Custom Domain + Free ACM Certificate (`~₹30–₹100/month`)**
   - Issue a **free** AWS Certificate Manager (ACM) TLS certificate in `ap-south-1` and attach it to an API Gateway HTTP API Custom Domain (`https://yourdomain.com`).
   - Serve static HTML/routes through a thin Lambda/S3 integration or SSR Lambda (`$1.00 / 1M requests` in API Gateway HTTP API), while serving media files (`vid-1.mp4`, `.webp`) over S3's native HTTPS endpoint to avoid API Gateway's `10 MB` payload limit.
3. **Not Recommended:** Serving the site over plain HTTP on S3 without an HTTPS proxy/domain mapping (insecure; breaks PWA installability and `Secure` admin cookies).
