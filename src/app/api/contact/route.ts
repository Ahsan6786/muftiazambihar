import { NextResponse, type NextRequest } from "next/server";
import { db, contactInquiries } from "@/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { contactInquirySchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "local";
    const rate = checkRateLimit(`contact:${ip}`, 8, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait before trying again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required fields accurately." },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(contactInquiries)
      .values(parsed.data)
      .returning();

    return NextResponse.json({ inquiry: { id: created.id } }, { status: 201 });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json(
      { error: "Failed to record inquiry." },
      { status: 500 }
    );
  }
}

