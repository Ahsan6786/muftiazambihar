# AWS Cost Estimate — `ap-south-1` (Mumbai)

**Target Monthly Budget:** `₹100 – ₹300 / month`  
**Hard Ceiling:** `₹500 / month` (including 18% GST for Indian AWS billing accounts)  
**Conversion Assumption:** `1 USD = ₹86.00 INR` + `18% GST` (effective multiplier: `1 USD ≈ ₹101.48 INR incl. GST`)

---

## 1. Unit Pricing in `ap-south-1` (Mumbai)

| AWS Service | Published Unit Pricing (`ap-south-1`) | Always-Free / 12-Month Free Tier |
| --- | --- | --- |
| **Amazon S3 Standard** | Storage: `$0.025 / GB-mo`<br>`PUT/POST/LIST`: `$0.005 / 1,000 req`<br>`GET`: `$0.0004 / 1,000 req`<br>Data Transfer Out: `$0.09 / GB` after free tier | **100 GB/month free Data Transfer Out** (aggregated across AWS). New accounts also get 5 GB S3 Standard (first 12 mos). |
| **AWS Lambda (`arm64`)** | Compute: `$0.0000133334 / GB-s`<br>Requests: `$0.20 / 1M requests` | **Always Free:** 1,000,000 requests + 400,000 GB-seconds/month |
| **API Gateway HTTP API (v2)** | `$1.00 / 1M requests` (first 300M) | 1M requests/mo for first 12 months on new accounts; `$1.00 / 1M` thereafter |
| **DynamoDB On-Demand** | Storage: `$0.285 / GB-mo`<br>Writes (WRU): `$0.71 / 1M WRU`<br>Reads (RRU): `$0.1425 / 1M RRU` | **Always Free:** 25 GB storage (under standard free tier rules apply primarily to provisioned RCUs/WCUs; on-demand bills strictly per request — pennies at low traffic) |
| **SSM Parameter Store** | Standard Parameters (`<= 4 KB`): **`$0.00` (Free)** | Always Free up to 10,000 Standard parameters |
| **CloudWatch Logs** | Ingestion: `$0.50 / GB`<br>Storage: `$0.03 / GB-mo` | **Always Free:** 5 GB ingestion + 5 GB archived storage/month |
| **AWS Certificate Manager (ACM)** | Public SSL Certificates: **`$0.00` (Free)** | Always Free |
| **DNS (Existing Provider)** | Existing domain registrar / Cloudflare Free: **`₹0`** | Route 53 avoided (`$0.50/zone/mo` saved) |
| **AWS Budgets** | First 2 cost budgets: **`$0.00` (Free)** | Always Free |

---

## 2. Monthly Usage Scenarios (Pre-Tax & Incl. 18% GST)

*Baseline media footprint observed in repository: `~17 MB` (`vid-1.mp4` 16 MB + WebP images ~0.9 MB + static assets <5 MB).*

### Scenario A: Low Traffic (Realistic Launch — Nana's Community Archive)
- **Traffic:** ~1,500 visitors/month, ~15,000 static page/asset views, ~5,000 API calls, ~20 admin uploads/edits/month, `0.25 GB` total S3 storage, `~3 GB` bandwidth out (including video views).
- **Pre-Tax USD:**
  - S3 Storage (`0.25 GB`) + Requests (`20k`): `$0.01`
  - S3 Bandwidth (`3 GB` < `100 GB` Free Tier): `$0.00`
  - Lambda (`5,000` req × `0.15s` @ `256 MB` = `188 GB-s`): `$0.00` (within 1M / 400k Always Free)
  - API Gateway HTTP API (`5,000` req @ `$1/1M`): `$0.01`
  - DynamoDB On-Demand (`5,000` reads + `100` writes + `<10 MB` storage): `< $0.01`
  - SSM Standard + CloudWatch (`< 50 MB` logs, 7d TTL) + Budget: `$0.00`
- **Total Low Scenario:** **`~$0.03 USD/month` ≈ `₹3 – ₹10 / month` (incl. 18% GST)**

### Scenario B: Medium Traffic (Active Community Sharing)
- **Traffic:** ~15,000 visitors/month, ~150,000 views, ~60,000 API calls, ~100 new articles/photos (`1 GB` S3 storage), `~25 GB` data transfer out.
- **Pre-Tax USD:**
  - S3 Storage (`1 GB`) + Requests (`150k GET`, `200 PUT`): `$0.09`
  - S3 Bandwidth (`25 GB` < `100 GB` Free Tier): `$0.00`
  - Lambda (`60k` req): `$0.00` (within Always Free)
  - API Gateway HTTP API (`60k` req): `$0.06`
  - DynamoDB On-Demand (`100k` reads, `5k` writes): `$0.02`
  - SSM + CloudWatch (`< 500 MB`, 7d TTL): `$0.00`
- **Total Medium Scenario:** **`~$0.17 USD/month` ≈ `₹17 – ₹25 / month` (incl. 18% GST)**

### Scenario C: High Traffic (Heavy Viral Traffic / Beyond Free Egress)
- **Traffic:** ~100,000 visitors/month, `500,000` API calls, `5 GB` S3 storage, **`140 GB` total outbound transfer** (40 GB above the 100 GB free egress allowance).
- **Pre-Tax USD:**
  - S3 Storage (`5 GB`): `$0.13`
  - S3 Requests (`1M GET`): `$0.40`
  - Bandwidth beyond 100 GB (`40 GB × $0.09`): `$3.60`
  - API Gateway HTTP API (`500k` req): `$0.50`
  - Lambda (`500k` req @ 256 MB, within Always Free): `$0.00`
  - DynamoDB On-Demand (`1M` reads + `20k` writes): `$0.16`
- **Total High Scenario:** **`~$4.79 USD/month` ≈ `₹486 / month` (incl. 18% GST)**

---

## 3. Confirmation Against Budget Targets

- **Account Status & Credits Note:** Account `728709252507` (`spanyx`) is on the **AWS Free Plan** with `$95.68 USD` remaining credits expiring **June 11, 2027**. Credits apply at the account level (shared with SPANYX's `spanyx-ec2`), are temporary, and may not cover every charge or service. This architecture is sized strictly below `₹500/month` on **real on-demand pricing even with ₹0 credits**.
- **Target `₹100–₹300/month`:** **Easily achievable** — realistic low and medium traffic costs **`₹3–₹25/month`**, leaving wide headroom under both the `₹100–₹300` target and the `₹500/month` hard cap.
- **Configured Budget Guardrail:** CloudFormation defines a **`$5.00 USD/month` (`~₹507` incl. GST / `₹430` ex-GST)** AWS Budget (`muftiazambihar-monthly-budget`) with email alerts at **50% (`$2.50`)**, **80% (`$4.00`)**, and **100% forecasted**. Also activate the `Project` user-defined cost-allocation tag in AWS Billing Console to isolate `Project=Muftiazambihar` spend reporting from `Project=SPANYX`.

---

## 4. What Could Unexpectedly Exceed ₹500/Month?

1. **S3 Video Streaming Bandwidth (`vid-1.mp4` at 16 MB):** Every 6,400 full video downloads equals `~100 GB` of egress. Beyond `100 GB/month`, S3 charges `$0.09/GB` (`~₹9.13/GB` incl. GST). **Mitigation:** `vid-1.mp4` was already shrunk from 89 MB to 16 MB; if traffic spikes heavily, caching static media behind Cloudflare Free reduces S3 egress dramatically.
2. **Unthrottled API Gateway Floods:** Without rate limits, millions of bot hits to API Gateway cost `$1.00/1M` requests. **Mitigation:** Configured `ThrottlingRateLimit: 25` req/s and `ThrottlingBurstLimit: 50` on `HttpApiStage`, plus DynamoDB rate limiting on `/api/auth/login`.
3. **Verbose CloudWatch Logging:** Logging full article payloads or request bodies could exceed the 5 GB/month free tier (`$0.50/GB`). **Mitigation:** Lambda logs errors only and enforces `RetentionInDays: 7`.
4. **Accidental Always-On Services:** Enabling RDS (`> ₹1,300/mo`), NAT Gateway (`> ₹3,200/mo`), or EC2 immediately breaks the ₹500/month budget — all strictly excluded here.
