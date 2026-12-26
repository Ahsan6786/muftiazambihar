import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const admin = await requireAdminPage();
  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="Scholarly Articles"
    >
      <ResourceManager
        title="Scholarly Articles & Essays"
        subtitle="Author and publish multilingual articles, essays, and juristic notes."
        apiBase="/api/admin/articles"
        hasSeoFields
        defaultValues={{
          slug: "",
          category: "islamic-jurisprudence",
          titleEn: "",
          titleUr: "",
          titleHi: "",
          excerptEn: "",
          excerptUr: "",
          excerptHi: "",
          contentEn: "",
          contentUr: "",
          contentHi: "",
          coverImageUrl: "",
          attachmentUrl: "",
          status: "published",
          featured: false,
          publishedAt: "",
          metaTitle: "",
          metaDescription: "",
          ogImage: "",
          noIndex: false,
        }}
        fields={[
          { type: "text", key: "category", label: "Category" },
          { type: "localized-text", baseKey: "title", label: "Article Title" },
          { type: "localized-textarea", baseKey: "excerpt", label: "Excerpt" },
          { type: "localized-richtext", baseKey: "content", label: "Article Body" },
          {
            type: "file",
            key: "coverImageUrl",
            label: "Cover Image",
            category: "general",
            accept: "image/*",
          },
          {
            type: "file",
            key: "attachmentUrl",
            label: "PDF Attachment (Optional)",
            category: "pdf_attachment",
            accept: "application/pdf",
          },
        ]}
        titleKeys={["titleEn", "titleUr", "titleHi"]}
        metaKeys={["category"]}
        fallbackTitle="Article"
      />
    </AdminShell>
  );
}

