import { NextResponse, type NextRequest } from "next/server";
import { desc, eq, type AnyColumn } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import type { ZodType } from "zod";
import { db } from "@/db";
import { logActivity, requireAdminApi } from "./auth";
import { sanitizeRichHtml, slugify } from "./sanitize";
import { revalidatePublicSection } from "./revalidate";
import { resolvePublishedAt } from "./validators";

export interface CrudResourceConfig<TData extends Record<string, unknown>> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  table: PgTable & Record<string, any>;
  idColumn: AnyColumn;
  orderByColumn: AnyColumn;
  schema: ZodType<TData>;
  entityType: string;
  publicSection: string;
  richHtmlFields?: string[];
  getSlugSource: (data: TData) => string;
  getActivityTitle: (data: TData) => string;
  transformInput?: (data: TData) => Record<string, unknown>;
}

function sanitizeFields(
  obj: Record<string, unknown>,
  fields: string[] = []
): Record<string, unknown> {
  const copy = { ...obj };
  for (const f of fields) {
    if (typeof copy[f] === "string") {
      copy[f] = sanitizeRichHtml(copy[f] as string);
    }
  }
  return copy;
}

export function createAdminCollectionHandlers<
  TData extends Record<string, unknown>,
>(config: CrudResourceConfig<TData>) {
  async function GET() {
    const admin = await requireAdminApi();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const items = await db
      .select()
      .from(config.table)
      .orderBy(desc(config.orderByColumn));
    return NextResponse.json({ items });
  }

  async function POST(request: NextRequest) {
    const admin = await requireAdminApi();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      const body = await request.json();
      const parsed = config.schema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Validation failed", issues: parsed.error.flatten() },
          { status: 400 }
        );
      }

      const data = parsed.data;
      const sanitized = sanitizeFields(data, config.richHtmlFields);
      const rawSlug =
        typeof sanitized.slug === "string" && sanitized.slug.trim()
          ? slugify(sanitized.slug)
          : slugify(config.getSlugSource(data));

      const status =
        sanitized.status === "published" ? "published" : "draft";
      const publishedAt = resolvePublishedAt(
        status,
        sanitized.publishedAt as string | null | undefined
      );

      const extra = config.transformInput ? config.transformInput(data) : {};

      const [created] = await db
        .insert(config.table)
        .values({
          ...sanitized,
          ...extra,
          slug: `${rawSlug}`,
          publishedAt,
          updatedAt: new Date(),
        })
        .returning();

      await logActivity({
        adminUserId: admin.userId,
        action: status === "published" ? "publish" : "create",
        entityType: config.entityType,
        entityId: created?.id as number,
        entityTitle: config.getActivityTitle(data),
      });

      revalidatePublicSection(config.publicSection);
      return NextResponse.json({ item: created }, { status: 201 });
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message.includes("unique")
          ? "An entry with this slug or identifier already exists."
          : "Failed to create record.";
      console.error(`Create ${config.entityType} error:`, err);
      return NextResponse.json({ error: message }, { status: 400 });
    }
  }

  return { GET, POST };
}

export function createAdminItemHandlers<
  TData extends Record<string, unknown>,
>(config: CrudResourceConfig<TData>) {
  async function PATCH(
    request: NextRequest,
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

    try {
      const body = await request.json();

      // Quick status / featured toggle support
      if (
        Object.keys(body).length <= 2 &&
        ("status" in body || "featured" in body) &&
        !("fatwaNumber" in body) &&
        !("titleEn" in body) &&
        !("degreeEn" in body) &&
        !("nameEn" in body)
      ) {
        const patch: Record<string, unknown> = { updatedAt: new Date() };
        if (body.status === "published" || body.status === "draft") {
          patch.status = body.status;
          if (body.status === "published") {
            patch.publishedAt = new Date();
          }
        }
        if (typeof body.featured === "boolean") {
          patch.featured = body.featured;
        }
        const [updated] = await db
          .update(config.table)
          .set(patch)
          .where(eq(config.idColumn, numericId))
          .returning();

        if (!updated) {
          return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        await logActivity({
          adminUserId: admin.userId,
          action:
            body.status === "published"
              ? "publish"
              : body.status === "draft"
                ? "unpublish"
                : "update",
          entityType: config.entityType,
          entityId: numericId,
          entityTitle: String(
            (updated as Record<string, unknown>).titleEn ||
              (updated as Record<string, unknown>).questionTitleEn ||
              (updated as Record<string, unknown>).degreeEn ||
              (updated as Record<string, unknown>).nameEn ||
              `#${numericId}`
          ),
        });

        revalidatePublicSection(config.publicSection);
        return NextResponse.json({ item: updated });
      }

      const parsed = config.schema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Validation failed", issues: parsed.error.flatten() },
          { status: 400 }
        );
      }

      const data = parsed.data;
      const sanitized = sanitizeFields(data, config.richHtmlFields);
      const rawSlug =
        typeof sanitized.slug === "string" && sanitized.slug.trim()
          ? slugify(sanitized.slug)
          : slugify(config.getSlugSource(data));

      const status =
        sanitized.status === "published" ? "published" : "draft";
      const publishedAt = resolvePublishedAt(
        status,
        sanitized.publishedAt as string | null | undefined
      );
      const extra = config.transformInput ? config.transformInput(data) : {};

      const [updated] = await db
        .update(config.table)
        .set({
          ...sanitized,
          ...extra,
          slug: rawSlug,
          publishedAt,
          updatedAt: new Date(),
        })
        .where(eq(config.idColumn, numericId))
        .returning();

      if (!updated) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }

      await logActivity({
        adminUserId: admin.userId,
        action: "update",
        entityType: config.entityType,
        entityId: numericId,
        entityTitle: config.getActivityTitle(data),
      });

      revalidatePublicSection(config.publicSection);
      return NextResponse.json({ item: updated });
    } catch (err) {
      console.error(`Update ${config.entityType} error:`, err);
      return NextResponse.json(
        { error: "Failed to update record." },
        { status: 400 }
      );
    }
  }

  async function DELETE(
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
      .delete(config.table)
      .where(eq(config.idColumn, numericId))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await logActivity({
      adminUserId: admin.userId,
      action: "delete",
      entityType: config.entityType,
      entityId: numericId,
      entityTitle: String(
        (deleted as Record<string, unknown>).titleEn ||
          (deleted as Record<string, unknown>).questionTitleEn ||
          (deleted as Record<string, unknown>).degreeEn ||
          (deleted as Record<string, unknown>).nameEn ||
          `#${numericId}`
      ),
    });

    revalidatePublicSection(config.publicSection);
    return NextResponse.json({ ok: true });
  }

  return { PATCH, DELETE };
}

