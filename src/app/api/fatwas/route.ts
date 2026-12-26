import { NextResponse, type NextRequest } from "next/server";
import { getPublishedFatwas } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const fatwaNumber = searchParams.get("number") ?? undefined;

  const list = await getPublishedFatwas({ q, category, fatwaNumber });
  return NextResponse.json({ fatwas: list });
}

