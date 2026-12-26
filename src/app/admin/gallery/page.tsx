import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const admin = await requireAdminPage();
  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="Historical Gallery"
    >
      <ResourceManager
        title="Historical Gallery & Scanned Documents"
        subtitle="Upload and curate historical photographs, recent photographs, and archival scanned documents."
        apiBase="/api/admin/gallery"
        defaultValues={{
          slug: "",
          category: "historical_photo",
          titleEn: "",
          titleUr: "",
          titleHi: "",
          captionEn: "",
          captionUr: "",
          captionHi: "",
          year: "",
          location: "",
          imageUrl: "",
          documentUrl: "",
          sortOrder: 0,
          status: "published",
          featured: false,
          publishedAt: "",
        }}
        fields={[
          {
            type: "select",
            key: "category",
            label: "Gallery Category",
            options: [
              { value: "historical_photo", label: "Historical Photograph" },
              { value: "recent_photo", label: "Recent Photograph" },
              { value: "scanned_document", label: "Scanned Document" },
            ],
          },
          { type: "localized-text", baseKey: "title", label: "Title" },
          { type: "localized-textarea", baseKey: "caption", label: "Caption / Description" },
          { type: "text", key: "year", label: "Year" },
          { type: "text", key: "location", label: "Location" },
          {
            type: "file",
            key: "imageUrl",
            label: "Photograph / Preview Image",
            category: "historical_photo",
            accept: "image/*",
          },
          {
            type: "file",
            key: "documentUrl",
            label: "Full Scanned Document PDF (Optional)",
            category: "scanned_document",
            accept: "application/pdf,image/*",
          },
          { type: "number", key: "sortOrder", label: "Sort Order" },
        ]}
        titleKeys={["titleEn", "titleUr", "titleHi"]}
        metaKeys={["category", "year", "location"]}
        fallbackTitle="Gallery Item"
      />
    </AdminShell>
  );
}

