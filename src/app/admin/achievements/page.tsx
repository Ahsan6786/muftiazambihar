import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const dynamic = "force-dynamic";

export default async function AdminAchievementsPage() {
  const admin = await requireAdminPage();
  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="Achievements & Recognitions"
    >
      <ResourceManager
        title="Achievements & Recognitions"
        subtitle="Manage verified scholarly honors, titles, and historic service milestones."
        apiBase="/api/admin/achievements"
        defaultValues={{
          slug: "",
          titleEn: "",
          titleUr: "",
          titleHi: "",
          year: "",
          awardedByEn: "",
          awardedByUr: "",
          awardedByHi: "",
          descriptionEn: "",
          descriptionUr: "",
          descriptionHi: "",
          documentUrl: "",
          sortOrder: 0,
          status: "published",
          featured: false,
          publishedAt: "",
        }}
        fields={[
          { type: "localized-text", baseKey: "title", label: "Title / Recognition" },
          { type: "text", key: "year", label: "Year (e.g. 2018)" },
          { type: "localized-text", baseKey: "awardedBy", label: "Conferred / Recognized By" },
          { type: "localized-richtext", baseKey: "description", label: "Details" },
          {
            type: "file",
            key: "documentUrl",
            label: "Certificate / Scanned Document",
            category: "scanned_document",
          },
          { type: "number", key: "sortOrder", label: "Sort Order" },
        ]}
        titleKeys={["titleEn", "titleUr", "titleHi"]}
        metaKeys={["year", "awardedByEn"]}
        fallbackTitle="Award"
      />
    </AdminShell>
  );
}

