import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

export const ALLOWED_MIME_TYPES = new Map<string, { ext: string; maxBytes: number }>([
  ["image/jpeg", { ext: "jpg", maxBytes: 15 * 1024 * 1024 }],
  ["image/png", { ext: "png", maxBytes: 15 * 1024 * 1024 }],
  ["image/webp", { ext: "webp", maxBytes: 15 * 1024 * 1024 }],
  ["image/avif", { ext: "avif", maxBytes: 15 * 1024 * 1024 }],
  ["application/pdf", { ext: "pdf", maxBytes: 60 * 1024 * 1024 }],
  ["audio/mpeg", { ext: "mp3", maxBytes: 120 * 1024 * 1024 }],
  ["audio/mp3", { ext: "mp3", maxBytes: 120 * 1024 * 1024 }],
  ["audio/mp4", { ext: "m4a", maxBytes: 120 * 1024 * 1024 }],
  ["audio/x-m4a", { ext: "m4a", maxBytes: 120 * 1024 * 1024 }],
  ["audio/wav", { ext: "wav", maxBytes: 120 * 1024 * 1024 }],
  ["audio/ogg", { ext: "ogg", maxBytes: 120 * 1024 * 1024 }],
]);

export const UPLOAD_ROOT = path.join(process.cwd(), "storage", "uploads");

export interface StoredFileResult {
  filename: string;
  url: string;
  storageProvider: "local" | "cloudinary";
  sizeBytes: number;
  mimeType: string;
}

function sanitizeCategoryFolder(category: string): string {
  const safe = category.replace(/[^a-z0-9_-]/gi, "").toLowerCase();
  return safe || "general";
}

export async function storeUploadedFile(params: {
  file: File;
  category: string;
}): Promise<StoredFileResult> {
  const { file, category } = params;
  const spec = ALLOWED_MIME_TYPES.get(file.type);
  if (!spec) {
    throw new Error(
      `Unsupported file format (${file.type || "unknown"}). Allowed: JPEG, PNG, WebP, AVIF, PDF, MP3, M4A, WAV, OGG.`
    );
  }
  if (file.size > spec.maxBytes) {
    throw new Error(
      `File exceeds maximum allowed size of ${Math.round(spec.maxBytes / (1024 * 1024))} MB.`
    );
  }

  let buffer = Buffer.from(await file.arrayBuffer());
  let outExt = spec.ext;
  let outMime = file.type;
  let outSize = file.size;

  // Automatically convert uploaded raster images to fast, web-sized WebP
  if (file.type.startsWith("image/")) {
    try {
      const optimized = await sharp(buffer)
        .rotate()
        .resize({
          width: 1600,
          height: 1600,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 82, effort: 5 })
        .toBuffer();
      buffer = optimized;
      outExt = "webp";
      outMime = "image/webp";
      outSize = optimized.length;
    } catch {
      // Fallback to original bytes if an image cannot be re-encoded
    }
  }

  const folder = sanitizeCategoryFolder(category);
  const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${outExt}`;

  // Optional Cloudinary integration when configured
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (cloudName && apiKey && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const publicId = `mufti-azam-bihar/${folder}/${uniqueName.replace(/\.[^.]+$/, "")}`;
    const signaturePayload = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto
      .createHash("sha1")
      .update(signaturePayload)
      .digest("hex");

    const form = new FormData();
    form.append("file", new Blob([buffer], { type: outMime }), uniqueName);
    form.append("api_key", apiKey);
    form.append("timestamp", timestamp);
    form.append("public_id", publicId);
    form.append("signature", signature);

    const resourceType = outMime.startsWith("image/")
      ? "image"
      : outMime.startsWith("audio/")
        ? "video"
        : "raw";

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      { method: "POST", body: form }
    );
    if (res.ok) {
      const json = (await res.json()) as { secure_url?: string };
      if (json.secure_url) {
        return {
          filename: uniqueName,
          url: json.secure_url,
          storageProvider: "cloudinary",
          sizeBytes: outSize,
          mimeType: outMime,
        };
      }
    }
  }

  const targetDir = path.join(UPLOAD_ROOT, folder);
  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, uniqueName);
  await fs.writeFile(targetPath, buffer);

  return {
    filename: `${folder}/${uniqueName}`,
    url: `/api/uploads/${folder}/${uniqueName}`,
    storageProvider: "local",
    sizeBytes: outSize,
    mimeType: outMime,
  };
}

export async function removeLocalFileIfPresent(filename: string): Promise<void> {
  if (!filename || filename.startsWith("http")) return;
  const resolved = path.resolve(UPLOAD_ROOT, filename);
  if (!resolved.startsWith(path.resolve(UPLOAD_ROOT) + path.sep)) return;
  try {
    await fs.unlink(resolved);
  } catch {
    // Ignore missing file on disk
  }
}

