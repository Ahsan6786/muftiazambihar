import { NextResponse, type NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db, mediaAssets } from "@/db";
import { logActivity, requireAdminApi } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const category = request.nextUrl.searchParams.get("category");
  const items =
    category && category !== "all"
      ? await db
          .select()
          .from(mediaAssets)
          .where(eq(mediaAssets.category, category as never))
          .orderBy(desc(mediaAssets.createdAt))
      : await db
          .select()
          .from(mediaAssets)
          .orderBy(desc(mediaAssets.createdAt));

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      externalUrl?: string;
      category?: string;
    };
    const externalUrl = String(body.externalUrl ?? "").trim();
    const title = String(body.title ?? "").trim() || externalUrl;
    if (!externalUrl || !/^https?:\/\//i.test(externalUrl)) {
      return NextResponse.json(
        { error: "Please enter a valid http/https video link." },
        { status: 400 }
      );
    }

    const [asset] = await db
      .insert(mediaAssets)
      .values({
        filename: externalUrl,
        originalName: title,
        mimeType: "text/url",
        sizeBytes: 0,
        url: externalUrl,
        externalUrl,
        storageProvider: "external",
        category: "video_link",
        altText: title,
        uploadedById: admin.userId,
      })
      .returning();

    await logActivity({
      adminUserId: admin.userId,
      action: "create",
      entityType: "media",
      entityId: asset.id,
      entityTitle: title,
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    console.error("Create video link error:", err);
    return NextResponse.json(
      { error: "Failed to save video link." },
      { status: 400 }
    );
  }
}

