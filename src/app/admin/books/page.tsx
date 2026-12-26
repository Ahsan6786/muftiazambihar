import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function AdminBooksPage() {
  return (
    <AdminShell pageTitle="Books & Publications">
      <ResourceManager
        title="Books & Publications"
        subtitle="Manage authored books, fatwa volumes, cover images, and downloadable PDF editions."
        apiBase="/api/admin/books"
        hasSeoFields
        defaultValues={{
          slug: "",
          titleEn: "",
          titleUr: "",
          titleHi: "",
          subtitleEn: "",
          subtitleUr: "",
          subtitleHi: "",
          volume: "",
          language: "Urdu",
          publicationYear: "",
          publisher: "",
          summaryEn: "",
          summaryUr: "",
          summaryHi: "",
          descriptionEn: "",
          descriptionUr: "",
          descriptionHi: "",
          coverImageUrl: "",
          pdfUrl: "",
          status: "published",
          featured: false,
          publishedAt: "",
          metaTitle: "",
          metaDescription: "",
          ogImage: "",
          noIndex: false,
        }}
        fields={[
          { type: "localized-text", baseKey: "title", label: "Book Title" },
          { type: "localized-text", baseKey: "subtitle", label: "Subtitle" },
          { type: "text", key: "volume", label: "Volume / Edition (e.g. Jild No. 1)" },
          { type: "text", key: "language", label: "Language (e.g. Urdu / Arabic)" },
          { type: "text", key: "publicationYear", label: "Publication Year" },
          { type: "text", key: "publisher", label: "Publisher" },
          { type: "localized-textarea", baseKey: "summary", label: "Short Summary" },
          { type: "localized-richtext", baseKey: "description", label: "Full Description" },
          {
            type: "file",
            key: "coverImageUrl",
            label: "Book Cover Image",
            category: "book_cover",
            accept: "image/*",
          },
          {
            type: "file",
            key: "pdfUrl",
            label: "Book PDF File",
            category: "pdf_attachment",
            accept: "application/pdf",
          },
        ]}
        titleKeys={["titleEn", "titleUr", "titleHi"]}
        metaKeys={["volume", "language", "publicationYear"]}
        fallbackTitle="Book"
      />
    </AdminShell>
  );
}

