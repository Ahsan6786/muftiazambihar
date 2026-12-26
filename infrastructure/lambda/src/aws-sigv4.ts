import crypto from "node:crypto";

export interface AwsCredentials {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
}

export function getEnvCredentials(): AwsCredentials {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID || "";
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY || "";
  const sessionToken = process.env.AWS_SESSION_TOKEN;
  if (!accessKeyId || !secretAccessKey) {
    throw new Error("Missing AWS runtime credentials in environment.");
  }
  return { accessKeyId, secretAccessKey, sessionToken };
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: string): string {
  return crypto.createHash("sha256").update(data, "utf8").digest("hex");
}

function getSigningKey(
  secretAccessKey: string,
  dateStamp: string,
  region: string,
  service: string
): Buffer {
  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  return hmacSha256(kService, "aws4_request");
}

function formatAmzDates(date = new Date()): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return { amzDate: iso, dateStamp: iso.slice(0, 8) };
}

export async function signedAwsJsonPost<TResponse>(params: {
  service: "dynamodb" | "ssm";
  region: string;
  target: string;
  payload: unknown;
  credentials?: AwsCredentials;
}): Promise<TResponse> {
  const { service, region, target, payload } = params;
  const creds = params.credentials ?? getEnvCredentials();
  const host = `${service}.${region}.amazonaws.com`;
  const endpoint = `https://${host}/`;
  const body = JSON.stringify(payload);
  const { amzDate, dateStamp } = formatAmzDates();
  const contentType = "application/x-amz-json-1.0";
  const payloadHash = sha256Hex(body);

  const canonicalHeadersMap: Record<string, string> = {
    "content-type": contentType,
    host,
    "x-amz-date": amzDate,
    "x-amz-target": target,
  };
  if (creds.sessionToken) {
    canonicalHeadersMap["x-amz-security-token"] = creds.sessionToken;
  }

  const sortedKeys = Object.keys(canonicalHeadersMap).sort();
  const canonicalHeaders = sortedKeys
    .map((k) => `${k}:${canonicalHeadersMap[k]}\n`)
    .join("");
  const signedHeaders = sortedKeys.join(";");
  const canonicalRequest = [
    "POST",
    "/",
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const scope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const signingKey = getSigningKey(creds.secretAccessKey, dateStamp, region, service);
  const signature = hmacSha256(signingKey, stringToSign).toString("hex");
  const authorization = `AWS4-HMAC-SHA256 Credential=${creds.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const fetchHeaders: Record<string, string> = {
    "Content-Type": contentType,
    "X-Amz-Date": amzDate,
    "X-Amz-Target": target,
    Authorization: authorization,
  };
  if (creds.sessionToken) {
    fetchHeaders["X-Amz-Security-Token"] = creds.sessionToken;
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: fetchHeaders,
    body,
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`AWS ${service} (${target}) failed (${res.status}): ${text}`);
  }
  return (text ? JSON.parse(text) : {}) as TResponse;
}

export function createPresignedS3PutUrl(params: {
  bucket: string;
  region: string;
  key: string;
  contentType: string;
  contentLength: number;
  expiresInSeconds: number;
  credentials?: AwsCredentials;
  now?: Date;
}): { uploadUrl: string; publicUrl: string } {
  const { bucket, region, key, contentType, contentLength, expiresInSeconds } = params;
  const creds = params.credentials ?? getEnvCredentials();
  const host = `${bucket}.s3.${region}.amazonaws.com`;
  const { amzDate, dateStamp } = formatAmzDates(params.now);
  const scope = `${dateStamp}/${region}/s3/aws4_request`;
  const encodedKey = key
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");

  const queryParams: Record<string, string> = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${creds.accessKeyId}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresInSeconds),
    "X-Amz-SignedHeaders": "content-length;content-type;host",
  };
  if (creds.sessionToken) {
    queryParams["X-Amz-Security-Token"] = creds.sessionToken;
  }

  const canonicalQuery = Object.keys(queryParams)
    .sort()
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(queryParams[k])}`)
    .join("&");

  const canonicalHeaders = `content-length:${contentLength}\ncontent-type:${contentType}\nhost:${host}\n`;
  const canonicalRequest = [
    "PUT",
    `/${encodedKey}`,
    canonicalQuery,
    canonicalHeaders,
    "content-length;content-type;host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const signingKey = getSigningKey(creds.secretAccessKey, dateStamp, region, "s3");
  const signature = hmacSha256(signingKey, stringToSign).toString("hex");

  const uploadUrl = `https://${host}/${encodedKey}?${canonicalQuery}&X-Amz-Signature=${signature}`;
  const publicUrl = `https://${host}/${encodedKey}`;
  return { uploadUrl, publicUrl };
}

export type DynamoAttr =
  | { S: string }
  | { N: string }
  | { BOOL: boolean }
  | { NULL: true }
  | { L: DynamoAttr[] }
  | { M: Record<string, DynamoAttr> };

export function toDynamoAttr(value: unknown): DynamoAttr {
  if (value === null || value === undefined) return { NULL: true };
  if (typeof value === "string") return { S: value };
  if (typeof value === "number") return { N: String(value) };
  if (typeof value === "boolean") return { BOOL: value };
  if (Array.isArray(value)) return { L: value.map((item) => toDynamoAttr(item)) };
  if (typeof value === "object") {
    const map: Record<string, DynamoAttr> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) map[k] = toDynamoAttr(v);
    }
    return { M: map };
  }
  return { S: String(value) };
}

export function fromDynamoAttr(attr: DynamoAttr | undefined): unknown {
  if (!attr) return undefined;
  if ("NULL" in attr) return null;
  if ("S" in attr) return attr.S;
  if ("N" in attr) return Number(attr.N);
  if ("BOOL" in attr) return attr.BOOL;
  if ("L" in attr) return attr.L.map((item) => fromDynamoAttr(item));
  if ("M" in attr) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(attr.M)) {
      obj[k] = fromDynamoAttr(v);
    }
    return obj;
  }
  return undefined;
}
