import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db, mediaAssets } from "@/db";
import { logActivity, requireAdminApi } from "@/lib/auth";
import { removeLocalFileIfPresent } from "@/lib/storage";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const [deleted] = await db
    .delete(mediaAssets)
    .where(eq(mediaAssets.id, numericId))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (deleted.storageProvider === "local") {
    await removeLocalFileIfPresent(deleted.filename);
  }

  await logActivity({
    adminUserId: admin.userId,
    action: "delete",
    entityType: "media",
    entityId: numericId,
    entityTitle: deleted.originalName,
  });

  return NextResponse.json({ ok: true });
}

