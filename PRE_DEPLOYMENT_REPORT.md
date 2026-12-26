# Pre-Deployment Readiness Report — Nana's Website (`ap-south-1`)

**Date:** 2026-12-27  
**Mode:** Pre-Deployment Only (**Zero production deployments executed**)

---

## 1. What Was Inspected

1. **Application Codebase (`/Users/ahsanimamkhan/mufti-azam-bihar`)**
   - Inspected `package.json`, `next.config.ts`, `src/proxy.ts`, `src/app/layout.tsx`, `src/app/[locale]/**`, `src/app/admin/**`, `src/app/api/**`, `src/db/schema.ts`, `src/lib/queries.ts`, `src/lib/storage.ts`, `src/app/sitemap.ts`, and `src/app/robots.ts`.
   - Verified the site is currently Next.js `16.4.6` with SSR (`force-dynamic` + `headers()` + Drizzle ORM PostgreSQL + local `storage/uploads/`).
2. **AWS CLI & Live Account State (`ap-south-1` Mumbai)**
   - Inspected read-only via `aws sts get-caller-identity`, `s3api list-buckets`, `dynamodb list-tables`, `lambda list-functions`, `apigatewayv2 get-apis`, `apigateway get-rest-apis`, `ssm describe-parameters`, `budgets describe-budgets`, `cloudformation list-stacks`, `ec2 describe-instances`, `ec2 describe-security-groups`, `rds describe-db-instances`, `route53 list-hosted-zones`, `cloudfront list-distributions`, `iam list-roles`, and `iam list-attached-user-policies`.
   - **Account ID:** `597437436068` | **Region:** `ap-south-1` | **IAM User:** `arn:aws:iam::597437436068:user/ltc-production-admin` (currently attached policy: `AdministratorAccess`).
   - **Existing Account Resources Found (Untouched — Isolated from `muftiazambihar-*`):**
     - S3 Buckets: `life-awakening-media-2026`, `mitwpu-ltc-media-prod`, `mitwpultc-media`
     - EC2 Instances: `i-04c096c85e4b07b15` (`life-transformation`), `i-0329fcb89c2f55146` (`life-awakening-server` / `Project=LifeAwakening`)
     - RDS Instances: `life-awakening-db`, `ltc-production-db`
     - Security Groups: `life-awakening-ec2-sg`, `life-awakening-rds-sg`, `ltc-rds-new-sg`, `ltc-prod-new-sg`, `launch-wizard-1`, `default`
     - IAM Roles: `life-awakening-ec2-role`, `LTC-EC2-S3-Role` (plus AWS service-linked roles)
     - Budgets: `LTC-Production-Monthly-Budget` (`$100.0 USD`)
     - DynamoDB Tables, Lambda Functions, API Gateway HTTP/REST APIs, CloudFormation Stacks, SSM Parameters (`ap-south-1`), Route 53 Hosted Zones, CloudFront Distributions: None (`0`).
     - No `spanyx-*` or `muftiazambihar-*` resources currently exist in `ap-south-1`.

---

## 2. What Was Configured & Prepared Locally

- `infrastructure/cloudformation-template.yaml`: Isolated stack `muftiazambihar-production` with `muftiazambihar-*` resource names, required project tags (`Project=Muftiazambihar`, `Environment=Production`, `ManagedBy=CloudFormation`, `Owner=IndependentWebsite`), S3 Frontend (`muftiazambihar-frontend-597437436068`), S3 Media (`muftiazambihar-media-597437436068`), DynamoDB `PAY_PER_REQUEST` (`muftiazambihar-content` + `GSI1` + TTL), `arm64` Node.js 20 Lambda & API Gateway HTTP API (`muftiazambihar-api` with CORS & throttling), 7-day CloudWatch Log Group (`/aws/lambda/muftiazambihar-api`), least-privilege Lambda IAM role (`muftiazambihar-lambda-execution-role`), and conditional `$5/mo` AWS Budget (`muftiazambihar-monthly-budget`).
- `infrastructure/iam/`: Scoped `lambda-execution-policy.json`, `deployer-policy.json` (`muftiazambihar-*` only), `s3-frontend-bucket-policy.json`, `s3-media-bucket-policy.json`.
- `infrastructure/dynamodb/schema.json` & `infrastructure/s3/{cors,lifecycle}.json`.
- `infrastructure/lambda/`: Zero-dependency TypeScript Lambda API (`src/{app,auth,aws-sigv4,index,types,validators}.ts`) implementing single-password login (`scrypt` + SSM `SecureString` + HMAC tokens), DynamoDB login rate limiting, draft/publish/unpublish/edit/delete/preview articles, and validated S3 presigned image uploads.
- `infrastructure/scripts/`: `validate-all.sh` (read-only), `_safety_guard.sh` (account `597437436068`, region `ap-south-1`, `muftiazambihar-` prefix checks), and guarded `setup-secrets.sh`, `deploy-backend.sh`, `deploy-frontend.sh` (require `DEPLOY_AUTHORIZED=YES`).
- Documentation & Templates: `AWS_ARCHITECTURE.md`, `AWS_COST_ESTIMATE.md`, `AWS_DEPLOYMENT_PLAN.md`, `AWS_SECURITY_CHECKLIST.md`, `.env.example` (passwords replaced with placeholders).

---

## 3. What Was Tested & Validated

- **`aws cloudformation validate-template`** against AWS `ap-south-1`: **Passed** (`0` errors).
- **JSON Policy & Schema Validation** (`infrastructure/{iam,dynamodb,s3}/*.json`): **All 7 files valid JSON**.
- **Lambda Backend TypeScript Compilation (`./node_modules/.bin/tsc -p infrastructure/lambda/tsconfig.json`)**: **Passed** (`0` errors).
- **Lambda Offline Test Suite (`node --test infrastructure/lambda/tests/api.test.mjs`)**: **2/2 tests passed** covering single-password login, 401/429 rate limiting, draft creation + XSS stripping, draft admin preview, publish/unpublish/delete, S3 presigned PUT MIME/size validation, SigV4 signing, and DynamoDB marshalling.
- **Production Next.js App Validation**: Existing local Next.js build (`npm run lint && npx tsc --noEmit && npm run build`) previously exited `0` (29 routes); untouched in this pre-deployment pass.

---

## 4. Estimated Monthly Bill (INR, `ap-south-1`)

- **Low Traffic (Realistic):** **`₹3 – ₹10 / month`** (incl. 18% GST)
- **Medium Traffic:** **`₹17 – ₹25 / month`** (incl. 18% GST)
- **High Traffic (140 GB egress):** **`~₹486 / month`** (incl. 18% GST)
- **Under ₹500/month Hard Cap:** **Yes** — safely under ₹100–₹300/month for normal traffic and guarded by a `$5/month` AWS Budget + API throttling + 7-day log retention.

---

## 5. Blockers & Items Remaining Before Deployment

1. **Frontend Static Export / API Adapter Integration:** Existing Next.js pages (`src/app/[locale]/**`) currently query local PostgreSQL via Drizzle SSR and rely on `src/proxy.ts` + `headers()`. Before running `deploy-frontend.sh`, we must connect the frontend/admin UI to the new API Gateway URL (`NEXT_PUBLIC_API_URL`) and enable static export (`output: "export"`)—or approve running a thin Lambda SSR adapter.
2. **HTTPS Architecture Choice (No CloudFront):** Since S3 static websites are **HTTP-only**, approve either:
   - **Cloudflare Free DNS Proxy (`₹0/mo`)** in front of S3, OR
   - **API Gateway HTTP API Custom Domain + ACM Certificate (`~₹30–₹100/mo`)** for 100% pure-AWS end-to-end HTTPS.
3. **Production Parameter Decisions Needed from You:**
   - Custom domain name (`ALLOWED_ORIGIN`, e.g. `https://muftiazambihar.com`)
   - Budget alert email (`BUDGET_ALERT_EMAIL`)
   - Single admin password to enter during `setup-secrets.sh`
4. **PostgreSQL -> DynamoDB Data Migration:** Migrate existing seeded/posted data (biography, profile, fatwas, books, articles, gallery) into DynamoDB once the stack is deployed.
5. **AWS `ltc-production-admin` Permissions:** Consider scoping down from `AdministratorAccess` using `infrastructure/iam/deployer-policy.json`.
