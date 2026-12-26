import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db, contactInquiries } from "@/db";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await db
    .select()
    .from(contactInquiries)
    .orderBy(desc(contactInquiries.createdAt));
  return NextResponse.json({ items });
}

