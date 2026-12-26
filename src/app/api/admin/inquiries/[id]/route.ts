import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db, contactInquiries } from "@/db";
import { requireAdminApi } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  const body = (await request.json()) as { isRead?: boolean };

  const [updated] = await db
    .update(contactInquiries)
    .set({ isRead: Boolean(body.isRead) })
    .where(eq(contactInquiries.id, numericId))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ item: updated });
}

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
  const [deleted] = await db
    .delete(contactInquiries)
    .where(eq(contactInquiries.id, numericId))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

