import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const dynamic = "force-dynamic";

export default async function AdminTeachersPage() {
  const admin = await requireAdminPage();
  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="Teachers & Institutions"
    >
      <ResourceManager
        title="Teachers & Mentors"
        subtitle="Manage revered teachers and institutions."
        apiBase="/api/admin/teachers"
        defaultValues={{
          nameEn: "",
          nameUr: "",
          nameHi: "",
          titleEn: "",
          titleUr: "",
          titleHi: "",
          institutionEn: "",
          institutionUr: "",
          institutionHi: "",
          locationEn: "",
          locationUr: "",
          locationHi: "",
          bioEn: "",
          bioUr: "",
          bioHi: "",
          imageUrl: "",
          sortOrder: 0,
          status: "published",
          featured: false,
          publishedAt: "",
        }}
        fields={[
          { type: "localized-text", baseKey: "name", label: "Teacher Name" },
          { type: "localized-text", baseKey: "title", label: "Honorific / Role" },
          { type: "localized-text", baseKey: "institution", label: "Institution" },
          { type: "localized-text", baseKey: "location", label: "City / Place" },
          { type: "localized-richtext", baseKey: "bio", label: "Biographical Note" },
          {
            type: "file",
            key: "imageUrl",
            label: "Photograph (Optional)",
            category: "historical_photo",
            accept: "image/*",
          },
          { type: "number", key: "sortOrder", label: "Sort Order" },
        ]}
        titleKeys={["nameEn", "nameUr", "nameHi"]}
        metaKeys={["locationEn", "institutionEn"]}
        fallbackTitle="Teacher"
      />
    </AdminShell>
  );
}

