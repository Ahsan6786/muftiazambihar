"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Upload, Trash2, Copy, Link as LinkIcon, FileText, Music } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface MediaAsset {
  id: number;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  category: string;
  createdAt: string;
}

const CATEGORIES = [
  { value: "all", label: "All Media" },
  { value: "historical_photo", label: "Historical Photographs" },
  { value: "recent_photo", label: "Recent Photographs" },
  { value: "audio_lecture", label: "Audio Lectures" },
  { value: "video_link", label: "Video Links" },
  { value: "book_cover", label: "Book Covers" },
  { value: "scanned_document", label: "Scanned Documents" },
  { value: "pdf_attachment", label: "PDF Attachments" },
  { value: "portrait", label: "Portraits" },
];

export function MediaManagerClient() {
  const { showToast } = useToast();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [filter, setFilter] = useState("all");
  const [uploadCategory, setUploadCategory] = useState("historical_photo");
  const [uploading, setUploading] = useState(false);
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAssets = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/media?category=${filter}`);
      const data = (await res.json()) as { items?: MediaAsset[] };
      setAssets(data.items ?? []);
    } catch {
      showToast("Failed to load media library.", "error");
    }
  }, [filter, showToast]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/media?category=${filter}`)
      .then((res) => res.json() as Promise<{ items?: MediaAsset[] }>)
      .then((data) => {
        if (active) setAssets(data.items ?? []);
      })
      .catch(() => {
        if (active) showToast("Failed to load media library.", "error");
      });
    return () => {
      active = false;
    };
  }, [filter, showToast]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("category", uploadCategory);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Upload failed");
      showToast("Media asset uploaded.", "success");
      await loadAssets();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: videoTitle, externalUrl: videoUrl }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to add link");
      showToast("Video link saved.", "success");
      setVideoTitle("");
      setVideoUrl("");
      await loadAssets();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/media/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      showToast("Asset deleted.", "success");
      setDeleteTarget(null);
      await loadAssets();
    } catch {
      showToast("Delete failed.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload & Video Link Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#D7DBD8] bg-white p-6 space-y-4">
          <h2 className="text-sm font-semibold text-[#133827]">
            Upload File (Photos, PDFs, Scanned Docs, Books, Audio)
          </h2>
          <div className="flex flex-wrap gap-3 items-center">
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
              className="border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
            >
              {CATEGORIES.filter((c) => c.value !== "all" && c.value !== "video_link").map(
                (c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                )
              )}
            </select>
            <label className="cursor-pointer inline-flex items-center gap-2 border border-[#133827] bg-[#133827] px-4 py-2 text-xs font-medium text-white hover:bg-[#0D281B]">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? "Uploading..." : "Select File to Upload"}
              <input
                type="file"
                accept="image/*,application/pdf,audio/*"
                disabled={uploading}
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <form
          onSubmit={handleAddVideo}
          className="border border-[#D7DBD8] bg-white p-6 space-y-3"
        >
          <h2 className="text-sm font-semibold text-[#133827]">
            Add External Video Link
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Video title"
              required
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              className="border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
            />
            <input
              type="url"
              placeholder="https://youtube.com/..."
              required
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 border border-[#133827] bg-white px-4 py-2 text-xs font-medium text-[#133827] hover:bg-[#EBF1EE]"
          >
            <LinkIcon className="w-3.5 h-3.5" /> Save Video Link
          </button>
        </form>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            type="button"
            onClick={() => setFilter(c.value)}
            className={`px-3 py-1.5 text-xs font-medium border ${
              filter === c.value
                ? "border-[#133827] bg-[#133827] text-white"
                : "border-[#D7DBD8] bg-white text-[#4A524D]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Assets Grid */}
      {assets.length === 0 ? (
        <div className="border border-[#D7DBD8] bg-white p-10 text-center text-sm text-[#4A524D]">
          No media assets in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="border border-[#D7DBD8] bg-white p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="h-36 bg-[#F2EFE7] border border-[#E8E4DA] flex items-center justify-center overflow-hidden mb-3">
                  {asset.mimeType.startsWith("image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.url}
                      alt={asset.originalName}
                      className="h-full w-full object-cover"
                    />
                  ) : asset.mimeType.startsWith("audio/") ? (
                    <Music className="w-8 h-8 text-[#133827]" />
                  ) : (
                    <FileText className="w-8 h-8 text-[#133827]" />
                  )}
                </div>
                <p className="text-[11px] uppercase tracking-wider text-[#8B734B] font-semibold">
                  {asset.category}
                </p>
                <p className="text-xs font-medium text-[#1C1F1D] truncate mt-0.5">
                  {asset.originalName}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8E4DA]">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(asset.url);
                    showToast("Asset URL copied.", "info");
                  }}
                  className="inline-flex items-center gap-1 border border-[#D7DBD8] px-2.5 py-1 text-xs text-[#133827] hover:bg-[#EBF1EE]"
                >
                  <Copy className="w-3 h-3" /> Copy URL
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(asset)}
                  className="inline-flex items-center gap-1 border border-[#D7DBD8] px-2.5 py-1 text-xs text-[#8C2D2D] hover:bg-[#F9ECEC]"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        description={`Remove "${deleteTarget?.originalName ?? ""}" permanently from the media library?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}