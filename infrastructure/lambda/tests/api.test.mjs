import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../dist/app.js";
import { hashAdminPassword } from "../dist/auth.js";
import { createPresignedS3PutUrl, fromDynamoAttr, toDynamoAttr } from "../dist/aws-sigv4.js";

function createInMemoryDeps(passwordPlain) {
  const articles = new Map();
  const slugIndex = new Map();
  const fatwas = new Map();
  const fatwaSlugIndex = new Map();
  const inquiries = [];
  const rateLimits = new Map();
  let siteConfig = null;

  const passwordHash = hashAdminPassword(passwordPlain);
  const sessionSecret = "test-session-secret-key-32-chars-min";

  return createApp({
    allowedOrigin: "https://example.com",
    maxImageBytes: 5 * 1024 * 1024,
    secrets: {
      async getSecrets() {
        return { adminPasswordHash: passwordHash, sessionSecret };
      },
    },
    signer: {
      async createPresignedPutUrl({ key }) {
        return {
          uploadUrl: `https://muftiazambihar-media-728709252507.s3.ap-south-1.amazonaws.com/${key}?X-Amz-Signature=mock`,
          publicUrl: `https://muftiazambihar-media-728709252507.s3.ap-south-1.amazonaws.com/${key}`,
        };
      },
    },
    store: {
      async getArticleById(id) {
        return articles.get(id) ?? null;
      },
      async getArticleBySlug(slug) {
        const id = slugIndex.get(slug);
        return id ? articles.get(id) ?? null : null;
      },
      async listArticlesByStatus(status) {
        return [...articles.values()]
          .filter((a) => a.status === status)
          .sort((a, b) => (b.publishedAt || b.updatedAt).localeCompare(a.publishedAt || a.updatedAt));
      },
      async saveArticle(article, previousSlug) {
        if (previousSlug && previousSlug !== article.slug) slugIndex.delete(previousSlug);
        articles.set(article.id, article);
        slugIndex.set(article.slug, article.id);
      },
      async deleteArticle(article) {
        articles.delete(article.id);
        slugIndex.delete(article.slug);
      },
      async getFatwaById(id) {
        return fatwas.get(id) ?? null;
      },
      async getFatwaBySlug(slug) {
        const id = fatwaSlugIndex.get(slug);
        return id ? fatwas.get(id) ?? null : null;
      },
      async listFatwasByStatus(status) {
        return [...fatwas.values()].filter((f) => f.status === status);
      },
      async saveFatwa(fatwa, previousSlug) {
        if (previousSlug && previousSlug !== fatwa.slug) fatwaSlugIndex.delete(previousSlug);
        fatwas.set(fatwa.id, fatwa);
        fatwaSlugIndex.set(fatwa.slug, fatwa.id);
      },
      async deleteFatwa(fatwa) {
        fatwas.delete(fatwa.id);
        fatwaSlugIndex.delete(fatwa.slug);
      },
      async saveInquiry(inq) {
        inquiries.push(inq);
      },
      async listInquiries() {
        return inquiries;
      },
      async getSiteConfig() {
        return siteConfig;
      },
      async saveSiteConfig(cfg) {
        siteConfig = cfg;
      },
      async incrementLoginAttempt(ip) {
        const next = (rateLimits.get(ip) ?? 0) + 1;
        rateLimits.set(ip, next);
        return next;
      },
      async resetLoginAttempts(ip) {
        rateLimits.delete(ip);
      },
    },
  });
}

function req(method, path, body, token, ip = "127.0.0.1") {
  return {
    rawPath: path,
    requestContext: { http: { method, path, sourceIp: ip } },
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: body !== undefined ? JSON.stringify(body) : null,
  };
}

test("Single-password login, rate limiting, article lifecycle, preview, and S3 upload validation", async () => {
  const handle = createInMemoryDeps("NanaSecret#2027");

  // 1. Unauthorized admin request is rejected
  const unauthRes = await handle(req("GET", "/api/admin/articles"));
  assert.equal(unauthRes.statusCode, 401);

  // 2. Wrong password returns 401
  const badLogin = await handle(req("POST", "/api/auth/login", { password: "wrong" }));
  assert.equal(badLogin.statusCode, 401);

  // 3. Correct single password succeeds & issues cookie + token
  const loginRes = await handle(req("POST", "/api/auth/login", { password: "NanaSecret#2027" }));
  assert.equal(loginRes.statusCode, 200);
  const { token } = JSON.parse(loginRes.body);
  assert.ok(token);
  assert.ok(loginRes.cookies?.[0]?.includes("HttpOnly"));

  // 4. Create draft article with XSS stripped and preview before publishing
  const createRes = await handle(
    req(
      "POST",
      "/api/admin/articles",
      {
        title: "Importance of Sincerity in Service",
        description: "Short editorial summary",
        content: "<p>Verified scholarly guidance.</p><script>alert(1)</script>",
        status: "draft",
      },
      token
    )
  );
  assert.equal(createRes.statusCode, 201);
  const created = JSON.parse(createRes.body).item;
  assert.equal(created.slug, "importance-of-sincerity-in-service");
  assert.equal(created.content, "<p>Verified scholarly guidance.</p>");

  // Draft should NOT be public yet, but previewable in admin
  const publicHidden = await handle(req("GET", `/api/articles/${created.slug}`));
  assert.equal(publicHidden.statusCode, 404);
  const adminPreview = await handle(req("GET", `/api/admin/articles/${created.id}`, undefined, token));
  assert.equal(adminPreview.statusCode, 200);

  // 5. Presigned upload validation (rejects >5MB or disallowed MIME, accepts webp)
  const badMime = await handle(
    req("POST", "/api/admin/upload-url", { contentType: "application/x-msdownload", contentLength: 1024 }, token)
  );
  assert.equal(badMime.statusCode, 400);

  const tooBig = await handle(
    req("POST", "/api/admin/upload-url", { contentType: "image/webp", contentLength: 9 * 1024 * 1024 }, token)
  );
  assert.equal(tooBig.statusCode, 400);

  const goodUpload = await handle(
    req("POST", "/api/admin/upload-url", { contentType: "image/webp", contentLength: 120_000 }, token)
  );
  assert.equal(goodUpload.statusCode, 200);
  const uploadData = JSON.parse(goodUpload.body);
  assert.match(uploadData.key, /^public\/articles\/\d{4}\/\d{2}\/.+\.webp$/);

  // 6. Publish article & attach uploaded image
  const publishRes = await handle(
    req(
      "PATCH",
      `/api/admin/articles/${created.id}`,
      {
        status: "published",
        featuredImage: uploadData.publicUrl,
        images: [uploadData.publicUrl],
        publishedAt: "2027-01-15T10:00:00.000Z",
      },
      token
    )
  );
  assert.equal(publishRes.statusCode, 200);

  const publicRead = await handle(req("GET", `/api/articles/${created.slug}`));
  assert.equal(publicRead.statusCode, 200);
  assert.equal(JSON.parse(publicRead.body).item.featuredImage, uploadData.publicUrl);

  // 7. Unpublish hides from public
  const unpubRes = await handle(
    req("PATCH", `/api/admin/articles/${created.id}`, { status: "draft" }, token)
  );
  assert.equal(unpubRes.statusCode, 200);
  const afterUnpub = await handle(req("GET", `/api/articles/${created.slug}`));
  assert.equal(afterUnpub.statusCode, 404);

  // 8. Delete article
  const delRes = await handle(req("DELETE", `/api/admin/articles/${created.id}`, undefined, token));
  assert.equal(delRes.statusCode, 200);

  // 9. Fatwa publish + public search + contact inquiry
  const fatwaCreate = await handle(
    req(
      "POST",
      "/api/admin/fatwas",
      {
        fatwaNumber: "101",
        category: "ibadat",
        questionTitleEn: "Ruling on Witr Prayer",
        questionEn: "<p>Question</p>",
        answerEn: "<p>Answer</p>",
        status: "published",
      },
      token
    )
  );
  assert.equal(fatwaCreate.statusCode, 201);
  const fatwaList = await handle(req("GET", "/api/fatwas"));
  assert.equal(JSON.parse(fatwaList.body).items.length, 1);

  const contactRes = await handle(
    req("POST", "/api/contact", {
      name: "Test Visitor",
      subject: "Question",
      message: "Please advise on timing.",
    })
  );
  assert.equal(contactRes.statusCode, 201);

  // 10. Rate limit enforces 429 after 10 bad login attempts
  for (let i = 0; i < 10; i++) {
    const res = await handle(req("POST", "/api/auth/login", { password: "bad" }, undefined, "203.0.113.99"));
    assert.equal(res.statusCode, 401);
  }
  const blocked = await handle(req("POST", "/api/auth/login", { password: "bad" }, undefined, "203.0.113.99"));
  assert.equal(blocked.statusCode, 429);
});

test("AWS SigV4 presigner & DynamoDB AttributeValue round-trip", () => {
  const sample = {
    id: "art-1",
    title: "Scholarly Note",
    images: ["https://cdn.example/a.webp"],
    publishedAt: null,
  };
  const roundTripped = fromDynamoAttr(toDynamoAttr(sample));
  assert.deepEqual(roundTripped, sample);

  const signed = createPresignedS3PutUrl({
    bucket: "muftiazambihar-media-728709252507",
    region: "ap-south-1",
    key: "public/articles/2027/01/test.webp",
    contentType: "image/webp",
    contentLength: 10240,
    expiresInSeconds: 120,
    credentials: {
      accessKeyId: "AKIAEXAMPLE000000000",
      secretAccessKey: "secretExampleKey0000000000000000000000",
      sessionToken: "sessionTokenExample",
    },
    now: new Date("2027-01-01T00:00:00.000Z"),
  });

  assert.match(signed.uploadUrl, /X-Amz-Algorithm=AWS4-HMAC-SHA256/);
  assert.match(signed.uploadUrl, /X-Amz-Security-Token=sessionTokenExample/);
  assert.match(signed.uploadUrl, /X-Amz-Signature=[a-f0-9]{64}$/);
  assert.equal(
    signed.publicUrl,
    "https://muftiazambihar-media-728709252507.s3.ap-south-1.amazonaws.com/public/articles/2027/01/test.webp"
  );
});
