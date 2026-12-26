import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db, adminUsers } from "@/db";
import { createAdminSession, logActivity, verifyPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "local";
    const rate = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please retry in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter the password." },
        { status: 400 }
      );
    }

    const fallbackEmail = (
      process.env.ADMIN_DEFAULT_EMAIL || "admin@gmail.com"
    ).toLowerCase();
    const requestedEmail = parsed.data.email?.trim().toLowerCase();

    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, requestedEmail || fallbackEmail))
      .limit(1);

    let user = rows[0];
    if (!user && !requestedEmail) {
      const fallbackRows = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.role, "super_admin"))
        .limit(1);
      user = fallbackRows[0];
    }

    if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      return NextResponse.json(
        { error: "Incorrect password." },
        { status: 401 }
      );
    }

    await createAdminSession(
      user.id,
      ip,
      request.headers.get("user-agent") ?? undefined
    );

    await logActivity({
      adminUserId: user.id,
      action: "login",
      entityType: "auth",
      entityId: user.id,
      entityTitle: user.email,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Authentication service error." },
      { status: 500 }
    );
  }
}

