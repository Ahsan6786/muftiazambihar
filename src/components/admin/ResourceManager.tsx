"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LanguageTabs } from "./LanguageTabs";
import { RichTextEditor } from "./RichTextEditor";
import { FileUploadField } from "./FileUploadField";
import { PublishControls } from "./PublishControls";

export type FieldDef =
  | {
      type: "localized-text";
      baseKey: string;
      label: string;
      required?: boolean;
    }
  | {
      type: "localized-textarea";
      baseKey: string;
      label: string;
    }
  | {
      type: "localized-richtext";
      baseKey: string;
      label: string;
    }
  | {
      type: "text";
      key: string;
      label: string;
      placeholder?: string;
      required?: boolean;
    }
  | {
      type: "number";
      key: string;
      label: string;
    }
  | {
      type: "date";
      key: string;
      label: string;
    }
  | {
      type: "select";
      key: string;
      label: string;
      options: { value: string; label: string }[];
    }
  | {
      type: "richtext-rtl";
      key: string;
      label: string;
    }
  | {
      type: "file";
      key: string;
      label: string;
      category?: string;
      accept?: string;
    };

export interface ResourceManagerProps {
  title: string;
  subtitle: string;
  apiBase: string;
  fields: FieldDef[];
  hasSeoFields?: boolean;
  defaultValues: Record<string, unknown>;
  titleKeys?: string[];
  metaKeys?: string[];
  fallbackTitle?: string;
  defaultTab?: "new" | "old";
}

const DEFAULT_TITLE_KEYS = [
  "questionTitleEn",
  "questionTitleUr",
  "questionTitleHi",
  "titleEn",
  "titleUr",
  "titleHi",
  "degreeEn",
  "degreeUr",
  "degreeHi",
  "nameEn",
  "nameUr",
  "nameHi",
];

export function ResourceManager({
  title,
  subtitle,
  apiBase,
  fields,
  hasSeoFields = false,
  defaultValues,
  titleKeys = DEFAULT_TITLE_KEYS,
  metaKeys = [],
  fallbackTitle = "Entry",
  defaultTab = "old",
}: ResourceManagerProps) {
  const { showToast } = useToast();
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [tab, setTab] = useState<"new" | "old">(defaultTab);
  const [form, setForm] = useState<Record<string, unknown>>({
    ...defaultValues,
    status: defaultValues.status ?? "published",
  });
  const [activeLang, setActiveLang] = useState<Locale>("en");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const resolveTitle = (item: Record<string, unknown>): string => {
    for (const key of titleKeys) {
      const val = item[key];
      if (typeof val === "string" && val.trim()) {
        return val.trim();
      }
    }
    if (item.fatwaNumber) return `Fatwa #${String(item.fatwaNumber)}`;
    return `${fallbackTitle} #${String(item.id ?? "")}`;
  };

  const resolveMeta = (item: Record<string, unknown>): string => {
    if (!metaKeys.length) return "";
    return metaKeys
      .map((k) => {
        const v = item[k];
        return typeof v === "string" || typeof v === "number"
          ? String(v).trim()
          : "";
      })
      .filter(Boolean)
      .join(" • ");
  };

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch(apiBase);
      if (!res.ok) throw new Error("Failed to load entries");
      const data = (await res.json()) as { items: Record<string, unknown>[] };
      setItems(data.items ?? []);
    } catch {
      showToast("Unable to load entries.", "error");
    } finally {
      setLoading(false);
    }
  }, [apiBase, showToast]);

  useEffect(() => {
    let active = true;
    fetch(apiBase)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load entries");
        return res.json() as Promise<{ items?: Record<string, unknown>[] }>;
      })
      .then((data) => {
        if (active) {
          setItems(data.items ?? []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          showToast("Unable to load entries.", "error");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [apiBase, showToast]);

  const openNew = () => {
    setEditingId(null);
    setForm({
      ...defaultValues,
      status: "published",
    });
    setActiveLang("en");
    setTab("new");
  };

  const openEdit = (item: Record<string, unknown>) => {
    setEditingId(Number(item.id));
    const normalized: Record<string, unknown> = { ...defaultValues, ...item };
    if (typeof item.publishedAt === "string") {
      normalized.publishedAt = item.publishedAt.slice(0, 10);
    }
    if (typeof item.recordedDate === "string") {
      normalized.recordedDate = item.recordedDate.slice(0, 10);
    }
    setForm(normalized);
    setActiveLang("en");
    setTab("new");
  };

  const setField = (key: string, val: unknown) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const endpoint = editingId ? `${apiBase}/${editingId}` : apiBase;
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to save entry.");
      }
      showToast(
        editingId ? "Post updated." : "Post saved and published.",
        "success"
      );
      setEditingId(null);
      setTab("old");
      await fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item: Record<string, unknown>) => {
    const nextStatus = item.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(`${apiBase}/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      showToast(
        nextStatus === "published" ? "Published live." : "Moved to draft.",
        "success"
      );
      await fetchItems();
    } catch {
      showToast("Failed to update publication status.", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`${apiBase}/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      showToast("Entry deleted.", "success");
      setDeleteTarget(null);
      await fetchItems();
    } catch {
      showToast("Delete failed.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const langSuffix =
    activeLang === "en" ? "En" : activeLang === "ur" ? "Ur" : "Hi";

  return (
    <div className="space-y-6">
      {/* Two Simple Buttons: New Post | Old Posts */}
      <div className="rounded-2xl border border-[#EAE7E0] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#0F2F22]">{title}</h2>
          <p className="text-xs text-[#525B56] mt-0.5">{subtitle}</p>
        </div>

        <div className="grid grid-cols-2 sm:inline-flex gap-2 bg-[#F3F1EC] p-1 rounded-full border border-[#E2DFD7] shrink-0">
          <button
            type="button"
            onClick={openNew}
            className={`rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-colors ${
              tab === "new"
                ? "bg-[#0F2F22] text-white"
                : "text-[#141715] hover:bg-white/70"
            }`}
          >
            + New Post
          </button>
          <button
            type="button"
            onClick={() => setTab("old")}
            className={`rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-colors ${
              tab === "old"
                ? "bg-[#0F2F22] text-white"
                : "text-[#141715] hover:bg-white/70"
            }`}
          >
            Old Posts ({items.length})
          </button>
        </div>
      </div>

      {tab === "new" ? (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#EAE7E0] bg-white p-6 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-[#EAE7E0] pb-4">
            <h3 className="text-sm font-semibold text-[#0F2F22]">
              {editingId ? "Edit Post" : "Create New Post"}
            </h3>
            <button
              type="button"
              onClick={() => setTab("old")}
              className="rounded-full border border-[#E2DFD7] px-3.5 py-1 text-xs font-medium text-[#525B56] hover:bg-[#F3F1EC]"
            >
              View Old Posts
            </button>
          </div>

          <LanguageTabs active={activeLang} onChange={setActiveLang} />

          <div className="space-y-5">
            {fields.map((field, idx) => {
              if (field.type === "localized-text") {
                const k = `${field.baseKey}${langSuffix}`;
                return (
                  <div key={idx}>
                    <label className="block text-xs font-medium text-[#525B56] mb-1">
                      {field.label} ({activeLang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      dir={activeLang === "ur" ? "rtl" : "ltr"}
                      value={String(form[k] ?? "")}
                      onChange={(e) => setField(k, e.target.value)}
                      className={`w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none ${
                        activeLang === "ur" ? "font-urdu-body" : ""
                      }`}
                    />
                  </div>
                );
              }

              if (field.type === "localized-textarea") {
                const k = `${field.baseKey}${langSuffix}`;
                return (
                  <div key={idx}>
                    <label className="block text-xs font-medium text-[#525B56] mb-1">
                      {field.label} ({activeLang.toUpperCase()})
                    </label>
                    <textarea
                      rows={3}
                      dir={activeLang === "ur" ? "rtl" : "ltr"}
                      value={String(form[k] ?? "")}
                      onChange={(e) => setField(k, e.target.value)}
                      className={`w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none ${
                        activeLang === "ur" ? "font-urdu-body" : ""
                      }`}
                    />
                  </div>
                );
              }

              if (field.type === "localized-richtext") {
                const k = `${field.baseKey}${langSuffix}`;
                return (
                  <RichTextEditor
                    key={`${idx}-${activeLang}-${editingId ?? "new"}`}
                    label={`${field.label} (${activeLang.toUpperCase()})`}
                    value={String(form[k] ?? "")}
                    onChange={(html) => setField(k, html)}
                    defaultDir={activeLang === "ur" ? "rtl" : "ltr"}
                  />
                );
              }

              if (field.type === "richtext-rtl") {
                return (
                  <RichTextEditor
                    key={`${idx}-${editingId ?? "new"}`}
                    label={field.label}
                    value={String(form[field.key] ?? "")}
                    onChange={(html) => setField(field.key, html)}
                    defaultDir="rtl"
                  />
                );
              }

              if (field.type === "text") {
                return (
                  <div key={idx}>
                    <label className="block text-xs font-medium text-[#525B56] mb-1">
                      {field.label}
                    </label>
                    <input
                      type="text"
                      required={field.required}
                      placeholder={field.placeholder}
                      value={String(form[field.key] ?? "")}
                      onChange={(e) => setField(field.key, e.target.value)}
                      className="w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none"
                    />
                  </div>
                );
              }

              if (field.type === "number") {
                return (
                  <div key={idx}>
                    <label className="block text-xs font-medium text-[#525B56] mb-1">
                      {field.label}
                    </label>
                    <input
                      type="number"
                      value={Number(form[field.key] ?? 0)}
                      onChange={(e) => setField(field.key, Number(e.target.value))}
                      className="w-40 rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none"
                    />
                  </div>
                );
              }

              if (field.type === "date") {
                return (
                  <div key={idx}>
                    <label className="block text-xs font-medium text-[#525B56] mb-1">
                      {field.label}
                    </label>
                    <input
                      type="date"
                      value={String(form[field.key] ?? "").slice(0, 10)}
                      onChange={(e) => setField(field.key, e.target.value)}
                      className="w-48 rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none"
                    />
                  </div>
                );
              }

              if (field.type === "select") {
                return (
                  <div key={idx}>
                    <label className="block text-xs font-medium text-[#525B56] mb-1">
                      {field.label}
                    </label>
                    <select
                      value={String(form[field.key] ?? "")}
                      onChange={(e) => setField(field.key, e.target.value)}
                      className="w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none"
                    >
                      {field.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field.type === "file") {
                return (
                  <FileUploadField
                    key={idx}
                    label={field.label}
                    value={String(form[field.key] ?? "")}
                    onChange={(url) => setField(field.key, url)}
                    category={field.category}
                    accept={field.accept}
                  />
                );
              }

              return null;
            })}

            {hasSeoFields && (
              <details className="rounded-xl border border-[#EAE7E0] bg-[#FAF9F6] p-4">
                <summary className="cursor-pointer text-xs font-semibold text-[#0F2F22]">
                  SEO & Custom URL (Optional)
                </summary>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#525B56] mb-1">
                      Custom URL Slug
                    </label>
                    <input
                      type="text"
                      value={String(form.slug ?? "")}
                      onChange={(e) => setField("slug", e.target.value)}
                      placeholder="Auto-generated if left blank"
                      className="w-full rounded-xl border border-[#D7DBD8] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#525B56] mb-1">
                      Meta Title
                    </label>
                    <input
                      type="text"
                      value={String(form.metaTitle ?? "")}
                      onChange={(e) => setField("metaTitle", e.target.value)}
                      className="w-full rounded-xl border border-[#D7DBD8] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#525B56] mb-1">
                      Meta Description
                    </label>
                    <textarea
                      rows={2}
                      value={String(form.metaDescription ?? "")}
                      onChange={(e) =>
                        setField("metaDescription", e.target.value)
                      }
                      className="w-full rounded-xl border border-[#D7DBD8] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </details>
            )}

            <PublishControls
              status={form.status === "published" ? "published" : "draft"}
              featured={Boolean(form.featured)}
              publishedAt={String(form.publishedAt ?? "")}
              onStatusChange={(s) => setField("status", s)}
              onFeaturedChange={(f) => setField("featured", f)}
              onPublishedAtChange={(d) => setField("publishedAt", d)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setTab("old")}
              className="rounded-full border border-[#D7DBD8] bg-white px-5 py-2.5 text-xs font-medium text-[#525B56] hover:bg-[#F3F1EC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full border border-[#0F2F22] bg-[#0F2F22] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#091F16] disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : form.status === "published"
                    ? "Publish Post"
                    : "Save Draft"}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-2xl border border-[#EAE7E0] bg-white overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-[#7C847F]">
              Loading previous posts...
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-[#525B56]">No posts found yet.</p>
              <button
                type="button"
                onClick={openNew}
                className="rounded-full bg-[#0F2F22] text-white px-5 py-2 text-xs font-medium"
              >
                + Create New Post
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#EAE7E0]">
              {items.map((item) => {
                const isPub = item.status === "published";
                const meta = resolveMeta(item);
                return (
                  <div
                    key={String(item.id)}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F6]"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-medium ${
                            isPub
                              ? "bg-[#0F2F22] text-white"
                              : "border border-[#D7DBD8] bg-[#F3F1EC] text-[#525B56]"
                          }`}
                        >
                          {isPub ? "Published" : "Draft"}
                        </span>
                        {meta && (
                          <span className="text-[#7C847F]">{meta}</span>
                        )}
                      </div>
                      <h3 className="font-medium text-sm sm:text-base text-[#141715] truncate">
                        {resolveTitle(item)}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="rounded-full border border-[#D7DBD8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#141715] hover:bg-[#F3F1EC]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(item)}
                        className="rounded-full border border-[#D7DBD8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F2F22] hover:bg-[#EEF4F1]"
                      >
                        {isPub ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="rounded-full border border-[#D7DBD8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#8C2D2D] hover:bg-[#F9ECEC]"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${
          deleteTarget ? resolveTitle(deleteTarget) : ""
        }"?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
