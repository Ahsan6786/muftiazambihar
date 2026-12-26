"use client";

import React, { useCallback, useEffect, useState } from "react";
import { apiFetch, IS_CLOUD_API, uploadFileSmart } from "@/lib/aws-api";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { RichTextEditor } from "./RichTextEditor";

interface ArticleItem {
  id: string | number;
  title: string;
  titleEn?: string;
  slug: string;
  description?: string;
  excerptEn?: string;
  content?: string;
  contentEn?: string;
  featuredImage?: string;
  coverImageUrl?: string;
  images?: string[];
  status: "draft" | "published";
  publishedAt: string | null;
  createdAt?: string;
  updatedAt?: string;
}

const EMPTY_ARTICLE = {
  title: "",
  description: "",
  content: "",
  featuredImage: "",
  images: [] as string[],
  publishedAt: "",
};

const DRAFT_KEY = "mab_simple_article_draft_v1";

function toLocalDatetimeValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function SimpleArticleManager() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"new" | "old">("new");
  const [items, setItems] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [form, setForm] = useState(EMPTY_ARTICLE);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ArticleItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const normalize = (raw: ArticleItem): ArticleItem => ({
    ...raw,
    title: raw.title || raw.titleEn || "Untitled Article",
    description: raw.description ?? raw.excerptEn ?? "",
    content: raw.content ?? raw.contentEn ?? "",
    featuredImage: raw.featuredImage ?? raw.coverImageUrl ?? "",
    images: Array.isArray(raw.images) ? raw.images : [],
  });

  const loadArticles = useCallback(async () => {
    try {
      const res = await apiFetch("/api/admin/articles");
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as { items?: ArticleItem[] };
      setItems((data.items ?? []).map(normalize));
    } catch {
      showToast("Could not load articles.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as typeof EMPTY_ARTICLE;
          if (parsed && (parsed.title || parsed.content)) {
            setForm({ ...EMPTY_ARTICLE, ...parsed });
          }
        }
      } catch {
        // ignore
      }
      await loadArticles();
    };
    void init();
    return () => {
      active = false;
    };
  }, [loadArticles]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        if (form.title || form.description || form.content || form.featuredImage) {
          localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
        } else {
          localStorage.removeItem(DRAFT_KEY);
        }
      } catch {
        // ignore
      }
    }, 250);
    return () => clearTimeout(t);
  }, [form]);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_ARTICLE);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    setTab("new");
  };

  const startEdit = (item: ArticleItem) => {
    const n = normalize(item);
    setEditingId(n.id);
    setForm({
      title: n.title || "",
      description: n.description || "",
      content: n.content || "",
      featuredImage: n.featuredImage || "",
      images: n.images || [],
      publishedAt: toLocalDatetimeValue(n.publishedAt),
    });
    setTab("new");
  };

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    asFeatured: boolean
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFileSmart(file, "general");
      setForm((prev) => ({
        ...prev,
        featuredImage: asFeatured || !prev.featuredImage ? res.url : prev.featuredImage,
        images: prev.images.includes(res.url) ? prev.images : [...prev.images, res.url],
      }));
      showToast("Photograph uploaded.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const submitArticle = async (status: "draft" | "published") => {
    if (!form.title.trim()) {
      showToast("Please enter an Article Title.", "error");
      return;
    }
    if (!form.content.replace(/<[^>]*>/g, "").trim()) {
      showToast("Please write Article Content.", "error");
      return;
    }

    setSaving(true);
    try {
      const publishedIso = form.publishedAt
        ? new Date(form.publishedAt).toISOString()
        : status === "published"
          ? new Date().toISOString()
          : null;

      const payload = IS_CLOUD_API
        ? {
            title: form.title.trim(),
            description: form.description.trim(),
            content: form.content,
            featuredImage: form.featuredImage,
            images: form.images,
            status,
            publishedAt: publishedIso,
          }
        : {
            category: "islamic-jurisprudence",
            titleEn: form.title.trim(),
            excerptEn: form.description.trim(),
            contentEn: form.content,
            coverImageUrl: form.featuredImage,
            status,
            publishedAt: publishedIso,
          };

      const endpoint = editingId
        ? `/api/admin/articles/${editingId}`
        : "/api/admin/articles";
      const res = await apiFetch(endpoint, {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Could not save article.");

      showToast(
        status === "published" ? "Article published!" : "Article saved as draft.",
        "success"
      );
      resetForm();
      await loadArticles();
      setTab("old");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: ArticleItem) => {
    const next = item.status === "published" ? "draft" : "published";
    try {
      const res = await apiFetch(`/api/admin/articles/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) throw new Error();
      showToast(
        next === "published" ? "Article published." : "Article unpublished.",
        "success"
      );
      await loadArticles();
    } catch {
      showToast("Failed to update article status.", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/admin/articles/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      showToast("Article deleted.", "success");
      setDeleteTarget(null);
      await loadArticles();
    } catch {
      showToast("Could not delete article.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex gap-2 bg-[#F3F1EC] p-1 rounded-full border border-[#E2DFD7]">
          <button
            type="button"
            onClick={() => setTab("new")}
            className={`rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-colors ${
              tab === "new" ? "bg-[#0F2F22] text-white" : "text-[#141715]"
            }`}
          >
            + New Article
          </button>
          <button
            type="button"
            onClick={() => setTab("old")}
            className={`rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-colors ${
              tab === "old" ? "bg-[#0F2F22] text-white" : "text-[#141715]"
            }`}
          >
            Saved Articles ({items.length})
          </button>
        </div>

        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            className="rounded-full border border-[#E2DFD7] bg-white px-4 py-1.5 text-xs font-medium text-[#525B56]"
          >
            Cancel Edit
          </button>
        )}
      </div>

      {tab === "new" ? (
        <div className="border border-[#EAE7E0] bg-white p-5 sm:p-7 space-y-5">
          <div>
            <label className="block text-xs font-medium text-[#525B56] mb-1.5">
              Article Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Enter article heading..."
              className="w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-base sm:text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#525B56] mb-1.5">
                Short Description
              </label>
              <input
                type="text"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Brief summary..."
                className="w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-base sm:text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525B56] mb-1.5">
                Publication Date
              </label>
              <input
                type="datetime-local"
                value={form.publishedAt}
                onChange={(e) =>
                  setForm((p) => ({ ...p, publishedAt: e.target.value }))
                }
                className="w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-base sm:text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none"
              />
            </div>
          </div>

          <div className="border border-[#EAE7E0] bg-[#FAF9F6] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#0F2F22]">
                Upload Photographs (JPG, PNG, WebP • Max 5 MB)
              </span>
              <label className="cursor-pointer rounded-full border border-[#0F2F22] bg-[#0F2F22] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#091F16]">
                {uploading ? "Uploading..." : "+ Upload Photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={(e) => handlePhotoUpload(e, !form.featuredImage)}
                  className="hidden"
                />
              </label>
            </div>

            {form.images.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {form.images.map((imgUrl) => {
                  const isFeatured = form.featuredImage === imgUrl;
                  return (
                    <div
                      key={imgUrl}
                      className="border border-[#D7DBD8] bg-white p-1.5 space-y-1.5 w-28"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgUrl}
                        alt="Uploaded photograph"
                        className="h-20 w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-1 text-[10px]">
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({ ...p, featuredImage: imgUrl }))
                          }
                          className={`px-1.5 py-0.5 border ${
                            isFeatured
                              ? "bg-[#0F2F22] text-white border-[#0F2F22]"
                              : "border-[#D7DBD8] text-[#525B56]"
                          }`}
                        >
                          {isFeatured ? "Cover" : "Set Cover"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              images: p.images.filter((u) => u !== imgUrl),
                              featuredImage:
                                p.featuredImage === imgUrl
                                  ? p.images.find((u) => u !== imgUrl) || ""
                                  : p.featuredImage,
                            }))
                          }
                          className="text-[#8C2D2D] px-1"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <RichTextEditor
            key={`article-body-${editingId ?? "new"}`}
            label="Article Content *"
            value={form.content}
            onChange={(html) => setForm((p) => ({ ...p, content: html }))}
            placeholder="Write the article here..."
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EAE7E0]">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="rounded-full border border-[#B59B6B] bg-white px-5 py-2.5 text-xs sm:text-sm font-medium text-[#0F2F22] hover:bg-[#FAF9F6]"
            >
              Preview Before Publishing
            </button>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => submitArticle("draft")}
                className="rounded-full border border-[#D7DBD8] bg-white px-5 py-2.5 text-xs sm:text-sm font-medium text-[#525B56] hover:bg-[#F3F1EC] disabled:opacity-50"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => submitArticle("published")}
                className="rounded-full border border-[#0F2F22] bg-[#0F2F22] px-6 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-[#091F16] disabled:opacity-50"
              >
                {saving
                  ? "Publishing..."
                  : editingId
                    ? "Update & Publish"
                    : "Publish Article"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="border border-[#EAE7E0] bg-white divide-y divide-[#EAE7E0]">
          {loading ? (
            <div className="p-8 text-center text-xs text-[#7C847F]">
              Loading articles...
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#525B56]">
              No articles posted yet.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={String(item.id)}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.featuredImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.featuredImage}
                      alt={item.title}
                      className="h-14 w-14 shrink-0 object-cover border border-[#EAE7E0]"
                    />
                  )}
                  <div className="min-w-0 space-y-1">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        item.status === "published"
                          ? "bg-[#EEF4F1] text-[#0F2F22]"
                          : "bg-[#F3F1EC] text-[#525B56]"
                      }`}
                    >
                      {item.status === "published" ? "Published" : "Draft"}
                    </span>
                    <h3 className="font-semibold text-sm sm:text-base text-[#141715] truncate">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="rounded-full border border-[#D7DBD8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#141715]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublish(item)}
                    className="rounded-full border border-[#D7DBD8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F2F22]"
                  >
                    {item.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-full border border-[#D7DBD8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#8C2D2D]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Formatted Pre-Publish Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-3xl w-full max-h-[88vh] overflow-y-auto bg-white border border-[#EAE7E0] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#EAE7E0] pb-3">
              <span className="text-xs uppercase tracking-[0.14em] text-[#B59B6B] font-semibold">
                Article Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-full border border-[#D7DBD8] px-4 py-1 text-xs font-medium text-[#0F2F22]"
              >
                Close Preview
              </button>
            </div>
            {form.featuredImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.featuredImage}
                alt={form.title}
                className="w-full max-h-72 object-cover border border-[#EAE7E0]"
              />
            )}
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F2F22]">
              {form.title || "Untitled Article"}
            </h2>
            {form.publishedAt && (
              <p className="text-xs text-[#7C847F]">
                Publication Date: {new Date(form.publishedAt).toLocaleString()}
              </p>
            )}
            {form.description && (
              <p className="text-sm text-[#525B56] font-medium">
                {form.description}
              </p>
            )}
            <div
              className="prose-editorial text-sm sm:text-base"
              dangerouslySetInnerHTML={{ __html: form.content || "<p>No content written yet.</p>" }}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Article"
        description="Are you sure you want to delete this article permanently?"
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
