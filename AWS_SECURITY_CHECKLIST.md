# AWS Security Checklist

## 1. Admin Authentication & Single-Password Protection
- [x] **No hardcoded passwords in frontend:** Frontend never stores or embeds the admin password or secret keys.
- [x] **Salted `scrypt` password storage:** `infrastructure/scripts/setup-secrets.sh` hashes the single password with a 16-byte random salt (`scrypt`, `N=16384, r=8, p=1`) and stores ONLY the hash in SSM `SecureString` (`/muftiazambihar/admin/password-hash`).
- [x] **Constant-time comparison:** `verifyAdminPassword()` in `infrastructure/lambda/src/auth.ts` uses `crypto.timingSafeEqual`.
- [x] **Expiring signed sessions:** `signSessionToken()` issues 7-day HMAC-SHA256 tokens signed by `/muftiazambihar/admin/session-secret` (`HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS).
- [x] **Login brute-force protection:** `POST /api/auth/login` enforces 10 attempts per IP per 15 minutes using DynamoDB `RATELIMIT#<ip>` with TTL auto-cleanup, returning `HTTP 429` beyond threshold.

## 2. IAM Least-Privilege Review (Action Required Before Prod)
- [ ] **Current CLI Identity Warning (`root`):** Live inspection of `AWS_PROFILE=spanyx` (`728709252507`) resolves as `arn:aws:iam::728709252507:root` (zero IAM users exist yet). Before routine operations, create an IAM deployer user/role with the scoped policy in `infrastructure/iam/deployer-policy.json` (`muftiazambihar-*` only) instead of operating as `root`.
- [x] **Lambda Execution Role Scoped:** `BackendLambdaRole` (`muftiazambihar-lambda-execution-role`, `infrastructure/iam/lambda-execution-policy.json`) grants access ONLY to:
  - `muftiazambihar-content` + `GSI1` (`GetItem`, `PutItem`, `UpdateItem`, `DeleteItem`, `Query` — NO `Scan` or `DeleteTable`)
  - `muftiazambihar-media-728709252507/public/*` (`PutObject`, `GetObject`, `DeleteObject` — NO `ListAllMyBuckets` or bucket policy writes)
  - The 2 exact SSM parameters (`/muftiazambihar/admin/password-hash`, `/muftiazambihar/admin/session-secret`)
  - CloudWatch Log Group `/aws/lambda/muftiazambihar-api:*`

## 3. API Gateway & Lambda Security
- [x] **Strict CORS:** Configured on API Gateway (`AllowedOrigin`, explicit methods/headers, no wildcard `*` with credentials).
- [x] **API Throttling:** `HttpApiStage` enforces `ThrottlingRateLimit: 25` req/s and `ThrottlingBurstLimit: 50` to prevent abuse and cost spikes.
- [x] **Input Validation & HTML Sanitization:** `infrastructure/lambda/src/validators.ts` validates field types/lengths, checks slug collisions, and strips `<script>`, `<iframe>`, `on*` event attributes, and `javascript:` URIs from article HTML.
- [x] **Auth Guard on All `/api/admin/*` Routes:** Unauthenticated requests immediately return `HTTP 401`.

## 4. S3 Bucket Security
- [x] **Separate buckets:** `FrontendBucket` (`muftiazambihar-frontend-728709252507`) is completely separate from `MediaBucket` (`muftiazambihar-media-728709252507`) and from SPANYX's `spanyx-backups-728709252507`.
- [x] **Least-privilege public access:** `MediaBucket` blocks all public ACLs (`BlockPublicAcls: true`, `BucketOwnerEnforced`) and allows public `s3:GetObject` ONLY on `/public/*`.
- [x] **Presigned Upload Guardrails:** Lambda validates MIME type (`image/jpeg`, `image/png`, `image/webp` only) and exact size (`1 byte – 5 MB`), signs `content-type` + `content-length` into the SigV4 PUT URL (expires in 120s), and uses UUID filenames (`public/articles/YYYY/MM/<uuid>.<ext>`).
- [x] **Orphan upload cleanup:** S3 Lifecycle rule aborts incomplete multipart uploads after 1 day.

## 5. Logging, Secrets & Billing Safeguards
- [x] **Zero credentials in repo/logs:** `.env.example` uses placeholders only; `.env*` is gitignored; Lambda never logs passwords, cookies, or SSM secret values.
- [x] **Controlled CloudWatch retention:** Log group `/aws/lambda/muftiazambihar-api` sets `RetentionInDays: 7`.
- [x] **AWS Budget Alerting:** CloudFormation template provisions an isolated `$5/month` budget (`muftiazambihar-monthly-budget`, `50%`, `80%`, `100%` alerts) once `BudgetAlertEmail` is supplied.
