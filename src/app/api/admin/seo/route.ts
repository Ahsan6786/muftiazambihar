import { NextResponse, type NextRequest } from "next/server";
import { asc } from "drizzle-orm";
import { db, seoMetadata } from "@/db";
import { logActivity, requireAdminApi } from "@/lib/auth";
import { revalidatePublicSection } from "@/lib/revalidate";
import { seoUpdateSchema } from "@/lib/validators";

export async function GET() {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await db
    .select()
    .from(seoMetadata)
    .orderBy(asc(seoMetadata.id));
  return NextResponse.json({ items });
}

export async function PUT(request: NextRequest) {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = seoUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed" },
        { status: 400 }
      );
    }

    const [updated] = await db
      .insert(seoMetadata)
      .values({ ...parsed.data, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: seoMetadata.pageKey,
        set: { ...parsed.data, updatedAt: new Date() },
      })
      .returning();

    await logActivity({
      adminUserId: admin.userId,
      action: "update",
      entityType: "seo",
      entityId: updated.id,
      entityTitle: updated.pageKey,
    });

    revalidatePublicSection(updated.slug);
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("Update SEO error:", err);
    return NextResponse.json(
      { error: "Failed to save SEO settings." },
      { status: 500 }
    );
  }
}

