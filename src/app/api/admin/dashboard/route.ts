import { NextResponse } from "next/server";
import { count, desc, eq } from "drizzle-orm";
import {
  db,
  fatwas,
  books,
  articles,
  speeches,
  galleryItems,
  contactInquiries,
  activityLogs,
} from "@/db";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    [fatwasPublished],
    [fatwasTotal],
    [booksCount],
    [articlesCount],
    [speechesCount],
    [galleryCount],
    [unreadInquiries],
    recentActivity,
  ] = await Promise.all([
    db
      .select({ value: count() })
      .from(fatwas)
      .where(eq(fatwas.status, "published")),
    db.select({ value: count() }).from(fatwas),
    db.select({ value: count() }).from(books),
    db.select({ value: count() }).from(articles),
    db.select({ value: count() }).from(speeches),
    db.select({ value: count() }).from(galleryItems),
    db
      .select({ value: count() })
      .from(contactInquiries)
      .where(eq(contactInquiries.isRead, false)),
    db
      .select()
      .from(activityLogs)
      .orderBy(desc(activityLogs.createdAt))
      .limit(12),
  ]);

  return NextResponse.json({
    stats: {
      publishedFatwas: fatwasPublished?.value ?? 0,
      totalFatwas: fatwasTotal?.value ?? 0,
      books: booksCount?.value ?? 0,
      articles: articlesCount?.value ?? 0,
      speeches: speechesCount?.value ?? 0,
      galleryImages: galleryCount?.value ?? 0,
      unreadInquiries: unreadInquiries?.value ?? 0,
    },
    recentActivity,
  });
}

