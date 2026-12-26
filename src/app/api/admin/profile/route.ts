import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db, siteProfile } from "@/db";
import { logActivity, requireAdminApi } from "@/lib/auth";
import { revalidatePublicSection } from "@/lib/revalidate";
import { siteProfileSchema } from "@/lib/validators";

export async function GET() {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(siteProfile)
    .where(eq(siteProfile.id, 1))
    .limit(1);
  return NextResponse.json({ profile: rows[0] ?? null });
}

export async function PUT(request: NextRequest) {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = siteProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile fields", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const [updated] = await db
      .insert(siteProfile)
      .values({ id: 1, ...parsed.data, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteProfile.id,
        set: { ...parsed.data, updatedAt: new Date() },
      })
      .returning();

    await logActivity({
      adminUserId: admin.userId,
      action: "update",
      entityType: "site_profile",
      entityId: 1,
      entityTitle: updated.fullNameEn,
    });

    revalidatePublicSection("");
    revalidatePublicSection("biography");
    revalidatePublicSection("contact");

    return NextResponse.json({ profile: updated });
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json(
      { error: "Failed to save profile." },
      { status: 500 }
    );
  }
}

