import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function AdminEducationPage() {
  return (
    <AdminShell pageTitle="Education & Islamic Studies">
      <ResourceManager
        title="Education & Academic Credentials"
        subtitle="Manage university degrees and Islamic seminary qualifications."
        apiBase="/api/admin/education"
        defaultValues={{
          degreeEn: "",
          degreeUr: "",
          degreeHi: "",
          institutionEn: "",
          institutionUr: "",
          institutionHi: "",
          locationEn: "",
          locationUr: "",
          locationHi: "",
          period: "",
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
          { type: "localized-text", baseKey: "degree", label: "Degree / Qualification" },
          { type: "localized-text", baseKey: "institution", label: "Institution" },
          { type: "localized-text", baseKey: "location", label: "Location" },
          { type: "text", key: "period", label: "Period / Year" },
          { type: "localized-richtext", baseKey: "description", label: "Details" },
          {
            type: "file",
            key: "documentUrl",
            label: "Certificate / Scanned Document",
            category: "scanned_document",
          },
          { type: "number", key: "sortOrder", label: "Sort Order" },
        ]}
        titleKeys={["degreeEn", "degreeUr", "degreeHi"]}
        metaKeys={["institutionEn", "period"]}
        fallbackTitle="Education"
      />
    </AdminShell>
  );
}

