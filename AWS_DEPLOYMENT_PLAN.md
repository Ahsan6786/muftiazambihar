# AWS Deployment Plan (Run Only After Explicit Authorization)

> **PRE-DEPLOYMENT NOTICE:** Nothing in this plan has been executed against production AWS resources. Run these commands only after approving the architecture, HTTPS option, and frontend static-export adaptation.

---

## 1. Pre-Deployment State Verified in SPANYX Account `728709252507` (`ap-south-1`)

- **AWS Profile & Identity:** `AWS_PROFILE=spanyx` -> `arn:aws:iam::728709252507:root` (Account ID `728709252507`). *Safety guard rejects legacy account `597437436068`.*
- **Existing SPANYX Resources (Completely Untouched):**
  - S3 Bucket: `spanyx-backups-728709252507`
  - EC2 Instance: `i-0b92bbf907721fd49` (`Name: spanyx-ec2`, `Project: SPANYX`, state `running`)
  - Security Groups: `sg-08bb51864371f8a08` (`spanyx-sg`), `sg-0f79353595f7673f0` (`default`)
  - IAM Role: `spanyx-ec2-role`
  - Existing DynamoDB / Lambda / API GW / Budgets / SSM / CloudFront: None (`0`)
- **Isolated Resource Namespace (`muftiazambihar-` Prefix, Tags: `Project=Muftiazambihar`, `Environment=Production`, `ManagedBy=CloudFormation`, `Owner=IndependentWebsite`):**
  - CloudFormation Stack: `muftiazambihar-production`
  - Frontend S3 Bucket: `muftiazambihar-frontend-728709252507`
  - Media S3 Bucket: `muftiazambihar-media-728709252507`
  - DynamoDB Table: `muftiazambihar-content`
  - Lambda Function & API Gateway HTTP API: `muftiazambihar-api`
  - IAM Execution Role: `muftiazambihar-lambda-execution-role`
  - IAM Deployer Policy: `muftiazambihar-deployer-policy` (`infrastructure/iam/deployer-policy.json`)
  - CloudWatch Log Group: `/aws/lambda/muftiazambihar-api` (7-day retention)
  - AWS Budget: `muftiazambihar-monthly-budget` (`$5/month`)
  - SSM Parameters: `/muftiazambihar/admin/password-hash`, `/muftiazambihar/admin/session-secret`

---

## 2. Deployment Sequence (When Authorized)

### Step 1: Validate Local Prerequisites (Read-Only, Already Tested)
```bash
./infrastructure/scripts/validate-all.sh
```

### Step 2: Store Single Admin Password & Session Secret in SSM (`SecureString`)
Prompts securely (password never stored in CloudFormation templates or shell files):
```bash
export DEPLOY_AUTHORIZED=YES
export AWS_PROFILE=spanyx
export AWS_REGION=ap-south-1
./infrastructure/scripts/setup-secrets.sh
```

### Step 3: Deploy CloudFormation Stack & Zero-Dependency Lambda Backend
```bash
export DEPLOY_AUTHORIZED=YES
export AWS_PROFILE=spanyx
export AWS_REGION=ap-south-1
export ALLOWED_ORIGIN="https://YOUR_CUSTOM_DOMAIN"
export BUDGET_ALERT_EMAIL="your-billing-alert@example.com"
./infrastructure/scripts/deploy-backend.sh
```
Record the printed `HttpApiEndpoint`, `MediaBucketHttpsEndpoint`, and `FrontendWebsiteHttpEndpoint` outputs.

### Step 4: Seed Initial Site Config & Articles into DynamoDB
Populate `CONFIG#SITE` (`siteProfile`, phones, Sitamarhi addresses) and any initial articles via `POST /api/admin/articles` or a one-time seed script targeting `muftiazambihar-content`.

### Step 5: Adapt & Build Static Frontend (`./out`)
Before syncing to S3, complete the frontend static adapter work:
1. Point frontend data hooks and Admin Panel API base to `NEXT_PUBLIC_API_URL=<HttpApiEndpoint>`.
2. Switch `next.config.ts` export profile (or static frontend build) so `out/` generates cleanly without server-only `headers()`/`proxy.ts` dependencies.
3. Build static assets into `./out`.

### Step 6: Upload Frontend Build to S3
```bash
export DEPLOY_AUTHORIZED=YES
./infrastructure/scripts/deploy-frontend.sh
```

### Step 7: Configure HTTPS & Custom Domain DNS for `muftiazambihar.online` (Without CloudFront)
Because S3 Static Website Hosting (`muftiazambihar-frontend-728709252507.s3-website.ap-south-1.amazonaws.com`) is HTTP-only and resolves buckets using the HTTP `Host` header, connect `muftiazambihar.online` using **Cloudflare Free (`₹0/month`)**:
1. Add `muftiazambihar.online` to Cloudflare Free and update your domain registrar nameservers to the two Cloudflare nameservers.
2. In **Cloudflare DNS -> Records**:
   - `CNAME` `@` -> `muftiazambihar-frontend-728709252507.s3-website.ap-south-1.amazonaws.com` (**Proxied / Orange Cloud = ON**)
   - `CNAME` `www` -> `muftiazambihar-frontend-728709252507.s3-website.ap-south-1.amazonaws.com` (**Proxied / Orange Cloud = ON**)
3. In **Cloudflare SSL/TLS -> Overview**: set encryption mode to **Flexible** (Cloudflare terminates HTTPS for `muftiazambihar.online` visitors and connects to the S3 website endpoint over HTTP) and enable **Always Use HTTPS**.
4. **Important S3 Host Header Rule** — in **Cloudflare Rules -> Origin Rules -> Create rule**:
   - When incoming requests match: All incoming requests (`Hostname equals muftiazambihar.online` OR `Hostname equals www.muftiazambihar.online`)
   - **Host Header -> Rewrite to**: `muftiazambihar-frontend-728709252507.s3-website.ap-south-1.amazonaws.com`
   *(This guarantees S3 serves the `muftiazambihar-frontend-728709252507` bucket cleanly over `https://muftiazambihar.online` with `₹0` extra AWS cost and without CloudFront.)*
5. Redirect `www.muftiazambihar.online/*` -> `https://muftiazambihar.online/$1` (`301`) in **Rules -> Redirect Rules** so canonical SEO signals stay unified on `https://muftiazambihar.online`.

*(Alternative pure-AWS option if not using Cloudflare: map an API Gateway Custom Domain + free `ap-south-1` ACM certificate, noting API Gateway request costs vs Cloudflare's `₹0/mo` static edge.)*

### Step 8: Post-Deploy Verification
1. Verify HTTPS loads cleanly on custom domain.
2. Test single-password login on `/admin/login`.
3. Create draft article -> upload WebP image via presigned S3 PUT -> preview -> publish -> verify live -> unpublish -> delete.
4. Confirm AWS Budget appears in Billing console with email alert active.

---

## 3. Environment Variables Required at Deploy Time

| Variable | Where Used | Example Placeholder |
| --- | --- | --- |
| `AWS_REGION` | CLI scripts / Lambda | `ap-south-1` |
| `ALLOWED_ORIGIN` | S3 CORS & API Gateway CORS | `https://yourdomain.com` |
| `BUDGET_ALERT_EMAIL` | CloudFormation `$5/mo` Budget | `alerts@example.com` |
| `NEXT_PUBLIC_API_URL` | Frontend build | `https://xxxx.execute-api.ap-south-1.amazonaws.com` |
| `SSM_ADMIN_PASSWORD_PARAM` | Lambda env | `/muftiazambihar/admin/password-hash` |
| `SSM_SESSION_SECRET_PARAM` | Lambda env | `/muftiazambihar/admin/session-secret` |

---

## 4. Rollback Strategy

- **Backend Lambda Rollback:** Run `aws lambda update-function-code --function-name muftiazambihar-api` with the previous zip artifact or publish numbered Lambda versions.
- **Frontend Rollback:** Keep the previous `./out` build tarball or re-sync previous build to `s3://muftiazambihar-frontend-728709252507`.
- **Full Teardown (Zero Ongoing Cost, Isolated):** Empty `s3://muftiazambihar-frontend-728709252507` and `s3://muftiazambihar-media-728709252507`, run `aws cloudformation delete-stack --profile spanyx --stack-name muftiazambihar-production --region ap-south-1`, and delete `/muftiazambihar/admin/password-hash` and `/muftiazambihar/admin/session-secret`. Never delete resources outside the `muftiazambihar-` prefix.
