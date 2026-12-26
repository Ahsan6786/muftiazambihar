import { NextResponse, type NextRequest } from "next/server";
import { db, mediaAssets } from "@/db";
import { logActivity, requireAdminApi } from "@/lib/auth";
import { storeUploadedFile } from "@/lib/storage";

const VALID_CATEGORIES = new Set([
  "historical_photo",
  "recent_photo",
  "audio_lecture",
  "video_link",
  "book_cover",
  "scanned_document",
  "pdf_attachment",
  "portrait",
  "general",
]);

export async function POST(request: NextRequest) {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawCategory = String(formData.get("category") ?? "general");
    const altText = String(formData.get("altText") ?? "").trim();

    const category = VALID_CATEGORIES.has(rawCategory)
      ? (rawCategory as
          | "historical_photo"
          | "recent_photo"
          | "audio_lecture"
          | "video_link"
          | "book_cover"
          | "scanned_document"
          | "pdf_attachment"
          | "portrait"
          | "general")
      : "general";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided for upload." },
        { status: 400 }
      );
    }

    const stored = await storeUploadedFile({ file, category });

    const [asset] = await db
      .insert(mediaAssets)
      .values({
        filename: stored.filename,
        originalName: file.name,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
        url: stored.url,
        storageProvider: stored.storageProvider,
        category,
        altText: altText || file.name,
        uploadedById: admin.userId,
      })
      .returning();

    await logActivity({
      adminUserId: admin.userId,
      action: "upload",
      entityType: "media",
      entityId: asset.id,
      entityTitle: asset.originalName,
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

