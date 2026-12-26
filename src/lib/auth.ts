import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, adminSessions, adminUsers, activityLogs } from "@/db";

export const SESSION_COOKIE_NAME = "mab_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface AdminSessionUser {
  sessionId: number;
  userId: number;
  email: string;
  name: string;
  role: "super_admin" | "editor";
}

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function verifyPassword(
  plainText: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plainText, passwordHash);
}

export async function createAdminSession(
  userId: number,
  ipAddress?: string,
  userAgent?: string
): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db.insert(adminSessions).values({
    userId,
    tokenHash,
    expiresAt,
    ipAddress: ipAddress ?? null,
    userAgent: userAgent ?? null,
  });

  await db
    .update(adminUsers)
    .set({ lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(adminUsers.id, userId));

  const headerStore = await headers();
  const isHttps = headerStore.get("x-forwarded-proto") === "https";
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    expires: expiresAt,
  });

  return rawToken;
}

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const rows = await db
    .select({
      sessionId: adminSessions.id,
      userId: adminUsers.id,
      email: adminUsers.email,
      name: adminUsers.name,
      role: adminUsers.role,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
    .where(
      and(
        eq(adminSessions.tokenHash, tokenHash),
        gt(adminSessions.expiresAt, new Date())
      )
    )
    .limit(1);

  return rows[0] ?? null;
}

export async function requireAdminApi(): Promise<AdminSessionUser | null> {
  return getAdminSession();
}

export async function requireAdminPage(): Promise<AdminSessionUser> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await db
      .delete(adminSessions)
      .where(eq(adminSessions.tokenHash, tokenHash));
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function logActivity(params: {
  adminUserId: number;
  action: "create" | "update" | "delete" | "publish" | "unpublish" | "upload" | "login";
  entityType: string;
  entityId?: string | number;
  entityTitle: string;
  details?: string;
}): Promise<void> {
  try {
    await db.insert(activityLogs).values({
      adminUserId: params.adminUserId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId !== undefined ? String(params.entityId) : "",
      entityTitle: params.entityTitle,
      details: params.details ?? "",
    });
  } catch (err) {
    console.error("Failed to record activity log:", err);
  }
}

