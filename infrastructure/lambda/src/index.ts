import {
  createPresignedS3PutUrl,
  fromDynamoAttr,
  signedAwsJsonPost,
  toDynamoAttr,
  type DynamoAttr,
} from "./aws-sigv4";
import { createApp } from "./app";
import type {
  ArticleRecord,
  ArticleStatus,
  ContactInquiryRecord,
  ContentStore,
  FatwaRecord,
  LambdaHttpEvent,
  LambdaHttpResponse,
  SecretProvider,
  SiteConfigRecord,
  UploadUrlSigner,
} from "./types";

const REGION = process.env.AWS_REGION || "ap-south-1";
const TABLE_NAME = process.env.TABLE_NAME || "muftiazambihar-content";
const MEDIA_BUCKET = process.env.MEDIA_BUCKET || "muftiazambihar-media-728709252507";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "http://localhost:3001";
const SSM_ADMIN_PASSWORD_PARAM =
  process.env.SSM_ADMIN_PASSWORD_PARAM || "/muftiazambihar/admin/password-hash";
const SSM_SESSION_SECRET_PARAM =
  process.env.SSM_SESSION_SECRET_PARAM || "/muftiazambihar/admin/session-secret";
const MAX_IMAGE_BYTES = Number(process.env.MAX_IMAGE_BYTES || 5 * 1024 * 1024);

function unwrapItem(raw: Record<string, DynamoAttr> | undefined): Record<string, unknown> | null {
  if (!raw) return null;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    out[k] = fromDynamoAttr(v);
  }
  return out;
}

const dynamoStore: ContentStore = {
  async getArticleById(id) {
    const res = await signedAwsJsonPost<{ Item?: Record<string, DynamoAttr> }>({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.GetItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: `ARTICLE#${id}` }, SK: { S: "META" } },
      },
    });
    const item = unwrapItem(res.Item);
    return (item?.article as ArticleRecord | undefined) ?? null;
  },

  async getArticleBySlug(slug) {
    const res = await signedAwsJsonPost<{ Item?: Record<string, DynamoAttr> }>({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.GetItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: `SLUG#${slug}` }, SK: { S: "META" } },
      },
    });
    const item = unwrapItem(res.Item);
    const articleId = item?.articleId as string | undefined;
    if (!articleId) return null;
    return dynamoStore.getArticleById(articleId);
  },

  async listArticlesByStatus(status: ArticleStatus, limit = 50) {
    const res = await signedAwsJsonPost<{ Items?: Record<string, DynamoAttr>[] }>({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.Query",
      payload: {
        TableName: TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk",
        ExpressionAttributeValues: { ":pk": { S: `ARTICLE#STATUS#${status}` } },
        ScanIndexForward: false,
        Limit: limit,
      },
    });
    return (res.Items ?? [])
      .map((raw) => unwrapItem(raw)?.article as ArticleRecord | undefined)
      .filter((a): a is ArticleRecord => Boolean(a));
  },

  async saveArticle(article, previousSlug) {
    const sortTimestamp = article.publishedAt || article.updatedAt;
    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.PutItem",
      payload: {
        TableName: TABLE_NAME,
        Item: {
          PK: { S: `ARTICLE#${article.id}` },
          SK: { S: "META" },
          GSI1PK: { S: `ARTICLE#STATUS#${article.status}` },
          GSI1SK: { S: `${sortTimestamp}#${article.id}` },
          article: toDynamoAttr(article),
        },
      },
    });

    if (previousSlug && previousSlug !== article.slug) {
      await signedAwsJsonPost({
        service: "dynamodb",
        region: REGION,
        target: "DynamoDB_20120810.DeleteItem",
        payload: {
          TableName: TABLE_NAME,
          Key: { PK: { S: `SLUG#${previousSlug}` }, SK: { S: "META" } },
        },
      });
    }

    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.PutItem",
      payload: {
        TableName: TABLE_NAME,
        Item: {
          PK: { S: `SLUG#${article.slug}` },
          SK: { S: "META" },
          articleId: { S: article.id },
        },
      },
    });
  },

  async deleteArticle(article) {
    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.DeleteItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: `ARTICLE#${article.id}` }, SK: { S: "META" } },
      },
    });
    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.DeleteItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: `SLUG#${article.slug}` }, SK: { S: "META" } },
      },
    });
  },

  async getFatwaById(id) {
    const res = await signedAwsJsonPost<{ Item?: Record<string, DynamoAttr> }>({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.GetItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: `FATWA#${id}` }, SK: { S: "META" } },
      },
    });
    return (unwrapItem(res.Item)?.fatwa as FatwaRecord | undefined) ?? null;
  },

  async getFatwaBySlug(slug) {
    const res = await signedAwsJsonPost<{ Item?: Record<string, DynamoAttr> }>({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.GetItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: `FATWA_SLUG#${slug}` }, SK: { S: "META" } },
      },
    });
    const fatwaId = unwrapItem(res.Item)?.fatwaId as string | undefined;
    if (!fatwaId) return null;
    return dynamoStore.getFatwaById!(fatwaId);
  },

  async listFatwasByStatus(status: ArticleStatus, limit = 100) {
    const res = await signedAwsJsonPost<{ Items?: Record<string, DynamoAttr>[] }>({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.Query",
      payload: {
        TableName: TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk",
        ExpressionAttributeValues: { ":pk": { S: `FATWA#STATUS#${status}` } },
        ScanIndexForward: false,
        Limit: limit,
      },
    });
    return (res.Items ?? [])
      .map((raw) => unwrapItem(raw)?.fatwa as FatwaRecord | undefined)
      .filter((f): f is FatwaRecord => Boolean(f));
  },

  async saveFatwa(fatwa, previousSlug) {
    const sortTs = fatwa.publishedAt || fatwa.updatedAt;
    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.PutItem",
      payload: {
        TableName: TABLE_NAME,
        Item: {
          PK: { S: `FATWA#${fatwa.id}` },
          SK: { S: "META" },
          GSI1PK: { S: `FATWA#STATUS#${fatwa.status}` },
          GSI1SK: { S: `${sortTs}#${fatwa.id}` },
          fatwa: toDynamoAttr(fatwa),
        },
      },
    });
    if (previousSlug && previousSlug !== fatwa.slug) {
      await signedAwsJsonPost({
        service: "dynamodb",
        region: REGION,
        target: "DynamoDB_20120810.DeleteItem",
        payload: {
          TableName: TABLE_NAME,
          Key: { PK: { S: `FATWA_SLUG#${previousSlug}` }, SK: { S: "META" } },
        },
      });
    }
    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.PutItem",
      payload: {
        TableName: TABLE_NAME,
        Item: {
          PK: { S: `FATWA_SLUG#${fatwa.slug}` },
          SK: { S: "META" },
          fatwaId: { S: fatwa.id },
        },
      },
    });
  },

  async deleteFatwa(fatwa) {
    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.DeleteItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: `FATWA#${fatwa.id}` }, SK: { S: "META" } },
      },
    });
    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.DeleteItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: `FATWA_SLUG#${fatwa.slug}` }, SK: { S: "META" } },
      },
    });
  },

  async saveInquiry(inquiry: ContactInquiryRecord) {
    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.PutItem",
      payload: {
        TableName: TABLE_NAME,
        Item: {
          PK: { S: `INQUIRY#${inquiry.id}` },
          SK: { S: "META" },
          GSI1PK: { S: "INQUIRY#ALL" },
          GSI1SK: { S: `${inquiry.createdAt}#${inquiry.id}` },
          inquiry: toDynamoAttr(inquiry),
        },
      },
    });
  },

  async listInquiries(limit = 50) {
    const res = await signedAwsJsonPost<{ Items?: Record<string, DynamoAttr>[] }>({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.Query",
      payload: {
        TableName: TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk",
        ExpressionAttributeValues: { ":pk": { S: "INQUIRY#ALL" } },
        ScanIndexForward: false,
        Limit: limit,
      },
    });
    return (res.Items ?? [])
      .map((raw) => unwrapItem(raw)?.inquiry as ContactInquiryRecord | undefined)
      .filter((i): i is ContactInquiryRecord => Boolean(i));
  },

  async getSiteConfig() {
    const res = await signedAwsJsonPost<{ Item?: Record<string, DynamoAttr> }>({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.GetItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: "CONFIG#SITE" }, SK: { S: "META" } },
      },
    });
    const item = unwrapItem(res.Item);
    return (item?.config as SiteConfigRecord | undefined) ?? null;
  },

  async saveSiteConfig(config) {
    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.PutItem",
      payload: {
        TableName: TABLE_NAME,
        Item: {
          PK: { S: "CONFIG#SITE" },
          SK: { S: "META" },
          config: toDynamoAttr(config),
        },
      },
    });
  },

  async incrementLoginAttempt(ip, windowSeconds) {
    const now = Math.floor(Date.now() / 1000);
    const res = await signedAwsJsonPost<{ Attributes?: Record<string, DynamoAttr> }>({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.UpdateItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: `RATELIMIT#${ip}` }, SK: { S: "LOGIN" } },
        UpdateExpression:
          "SET #cnt = if_not_exists(#cnt, :zero) + :inc, #ttl = if_not_exists(#ttl, :expiry)",
        ExpressionAttributeNames: { "#cnt": "count", "#ttl": "ttl" },
        ExpressionAttributeValues: {
          ":zero": { N: "0" },
          ":inc": { N: "1" },
          ":expiry": { N: String(now + windowSeconds) },
        },
        ReturnValues: "UPDATED_NEW",
      },
    });
    const attrs = unwrapItem(res.Attributes);
    return Number(attrs?.count ?? 1);
  },

  async resetLoginAttempts(ip) {
    await signedAwsJsonPost({
      service: "dynamodb",
      region: REGION,
      target: "DynamoDB_20120810.DeleteItem",
      payload: {
        TableName: TABLE_NAME,
        Key: { PK: { S: `RATELIMIT#${ip}` }, SK: { S: "LOGIN" } },
      },
    });
  },
};

let cachedSecrets: { adminPasswordHash: string; sessionSecret: string; fetchedAt: number } | null =
  null;

const ssmSecretProvider: SecretProvider = {
  async getSecrets() {
    const now = Date.now();
    if (cachedSecrets && now - cachedSecrets.fetchedAt < 5 * 60 * 1000) {
      return cachedSecrets;
    }

    const res = await signedAwsJsonPost<{
      Parameters?: Array<{ Name?: string; Value?: string }>;
    }>({
      service: "ssm",
      region: REGION,
      target: "AmazonSSM.GetParameters",
      payload: {
        Names: [SSM_ADMIN_PASSWORD_PARAM, SSM_SESSION_SECRET_PARAM],
        WithDecryption: true,
      },
    });

    const map = new Map<string, string>();
    for (const param of res.Parameters ?? []) {
      if (param.Name && param.Value) map.set(param.Name, param.Value);
    }

    const adminPasswordHash = map.get(SSM_ADMIN_PASSWORD_PARAM);
    const sessionSecret = map.get(SSM_SESSION_SECRET_PARAM);
    if (!adminPasswordHash || !sessionSecret) {
      throw new Error("Missing SSM SecureString parameters for authentication.");
    }

    cachedSecrets = { adminPasswordHash, sessionSecret, fetchedAt: now };
    return cachedSecrets;
  },
};

const s3Signer: UploadUrlSigner = {
  async createPresignedPutUrl({ key, contentType, contentLength, expiresInSeconds }) {
    return createPresignedS3PutUrl({
      bucket: MEDIA_BUCKET,
      region: REGION,
      key,
      contentType,
      contentLength,
      expiresInSeconds,
    });
  },
};

const app = createApp({
  store: dynamoStore,
  secrets: ssmSecretProvider,
  signer: s3Signer,
  allowedOrigin: ALLOWED_ORIGIN,
  maxImageBytes: MAX_IMAGE_BYTES,
});

export async function handler(event: LambdaHttpEvent): Promise<LambdaHttpResponse> {
  return app(event);
}
