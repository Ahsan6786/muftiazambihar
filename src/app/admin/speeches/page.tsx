import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const dynamic = "force-dynamic";

export default async function AdminSpeechesPage() {
  const admin = await requireAdminPage();
  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="Speeches & Lectures"
    >
      <ResourceManager
        title="Speeches & Lectures"
        subtitle="Upload audio lectures, add video links, and publish speech transcripts or summaries."
        apiBase="/api/admin/speeches"
        hasSeoFields
        defaultValues={{
          slug: "",
          titleEn: "",
          titleUr: "",
          titleHi: "",
          occasionEn: "",
          occasionUr: "",
          occasionHi: "",
          locationEn: "",
          locationUr: "",
          locationHi: "",
          descriptionEn: "",
          descriptionUr: "",
          descriptionHi: "",
          audioUrl: "",
          videoUrl: "",
          thumbnailUrl: "",
          duration: "",
          recordedDate: "",
          status: "published",
          featured: false,
          publishedAt: "",
          metaTitle: "",
          metaDescription: "",
          ogImage: "",
          noIndex: false,
        }}
        fields={[
          { type: "localized-text", baseKey: "title", label: "Lecture / Speech Title" },
          { type: "localized-text", baseKey: "occasion", label: "Occasion / Event" },
          { type: "localized-text", baseKey: "location", label: "Location / Venue" },
          { type: "text", key: "duration", label: "Duration (e.g. 42:15)" },
          { type: "date", key: "recordedDate", label: "Recorded Date" },
          {
            type: "file",
            key: "audioUrl",
            label: "Audio Lecture File (MP3 / M4A / WAV)",
            category: "audio_lecture",
            accept: "audio/*",
          },
          {
            type: "text",
            key: "videoUrl",
            label: "Video URL (YouTube / Archive Link)",
            placeholder: "https://...",
          },
          {
            type: "file",
            key: "thumbnailUrl",
            label: "Thumbnail Image (Optional)",
            category: "recent_photo",
            accept: "image/*",
          },
          {
            type: "localized-richtext",
            baseKey: "description",
            label: "Notes / Transcript",
          },
        ]}
        titleKeys={["titleEn", "titleUr", "titleHi"]}
        metaKeys={["locationEn", "duration"]}
        fallbackTitle="Speech"
      />
    </AdminShell>
  );
}

