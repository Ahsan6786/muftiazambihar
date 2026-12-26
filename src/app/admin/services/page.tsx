import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function AdminServicesPage() {
  return (
    <AdminShell pageTitle="Religious Services">
      <ResourceManager
        title="Islamic & Religious Services"
        subtitle="Manage areas of religious, juristic, and spiritual service."
        apiBase="/api/admin/services"
        defaultValues={{
          titleEn: "",
          titleUr: "",
          titleHi: "",
          periodLabel: "",
          summaryEn: "",
          summaryUr: "",
          summaryHi: "",
          contentEn: "",
          contentUr: "",
          contentHi: "",
          imageUrl: "",
          sortOrder: 0,
          status: "published",
          featured: false,
          publishedAt: "",
        }}
        fields={[
          { type: "localized-text", baseKey: "title", label: "Service Title" },
          { type: "text", key: "periodLabel", label: "Period Label (e.g. Since 1982)" },
          { type: "localized-textarea", baseKey: "summary", label: "Short Summary" },
          { type: "localized-richtext", baseKey: "content", label: "Detailed Description" },
          {
            type: "file",
            key: "imageUrl",
            label: "Image (Optional)",
            category: "general",
            accept: "image/*",
          },
          { type: "number", key: "sortOrder", label: "Sort Order" },
        ]}
        titleKeys={["titleEn", "titleUr", "titleHi"]}
        metaKeys={["periodLabel"]}
        fallbackTitle="Service"
      />
    </AdminShell>
  );
}

