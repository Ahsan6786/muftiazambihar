"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FATWA_CATEGORIES, type Locale } from "@/i18n/config";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { RichTextEditor } from "./RichTextEditor";
import { apiFetch } from "@/lib/aws-api";

interface FatwaRecord {
  id: string | number;
  fatwaNumber: string;
  slug: string;
  category: string;
  questionTitleEn: string;
  questionTitleUr: string;
  questionTitleHi: string;
  questionEn: string;
  questionUr: string;
  questionHi: string;
  answerEn: string;
  answerUr: string;
  answerHi: string;
  status: "draft" | "published";
  featured: boolean;
  publishedAt: string | null;
  createdAt: string;
}

const EMPTY_FORM = {
  fatwaNumber: "",
  category: "general",
  questionTitleEn: "",
  questionTitleUr: "",
  questionTitleHi: "",
  questionEn: "",
  questionUr: "",
  questionHi: "",
  answerEn: "",
  answerUr: "",
  answerHi: "",
};

type FatwaFormState = typeof EMPTY_FORM;

const AUTOSAVE_KEY = "mab_fatwa_autosave_v1";

interface SavedDraftPayload {
  editingId: string | number | null;
  activeLang: Locale;
  form: FatwaFormState;
  savedAt: number;
}

const CATEGORY_LABELS: Record<string, string> = {
  general: "General",
  aqeedah: "Aqeedah (Beliefs)",
  ibadat: "Ibadat (Prayer, Fasting, Zakat, Hajj)",
  "nikah-talaq": "Nikah & Family",
  muamalat: "Muamalat (Business & Finance)",
  mirath: "Mirath (Inheritance)",
  "social-ethics": "Social & Ethics",
};

function stripEmptyHtml(val: string): string {
  return val
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function hasTypedContent(f: FatwaFormState): boolean {
  return Boolean(
    f.questionTitleEn.trim() ||
      f.questionTitleUr.trim() ||
      f.questionTitleHi.trim() ||
      stripEmptyHtml(f.questionEn) ||
      stripEmptyHtml(f.questionUr) ||
      stripEmptyHtml(f.questionHi) ||
      stripEmptyHtml(f.answerEn) ||
      stripEmptyHtml(f.answerUr) ||
      stripEmptyHtml(f.answerHi)
  );
}

export function SimpleFatwaManager() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"new" | "old">("new");
  const [items, setItems] = useState<FatwaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [activeLang, setActiveLang] = useState<Locale>("en");
  const [form, setForm] = useState<FatwaFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<FatwaRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [draftStatus, setDraftStatus] = useState<string>("");

  const hydratedRef = useRef(false);
  const latestSnapshotRef = useRef<SavedDraftPayload>({
    editingId: null,
    activeLang: "en",
    form: EMPTY_FORM,
    savedAt: 0,
  });

  const clearSavedDraft = useCallback(() => {
    try {
      localStorage.removeItem(AUTOSAVE_KEY);
    } catch {
      // ignore storage access errors
    }
    setDraftStatus("");
  }, []);

  const loadFatwas = useCallback(async () => {
    try {
      const res = await apiFetch("/api/admin/fatwas");
      if (!res.ok) throw new Error("Failed to load fatwas");
      const data = (await res.json()) as { items?: FatwaRecord[] };
      const list = data.items ?? [];
      setItems(list);
      return list;
    } catch {
      showToast("Could not load previous posts.", "error");
      return [];
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // Restore auto-saved local memory + load existing Fatwas on mount
  useEffect(() => {
    let mounted = true;
    let restoredFromMemory = false;

    const init = async () => {
      try {
        const raw = localStorage.getItem(AUTOSAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SavedDraftPayload>;
          if (parsed && parsed.form && hasTypedContent(parsed.form)) {
            restoredFromMemory = true;
            if (mounted) {
              setForm({ ...EMPTY_FORM, ...parsed.form });
              setEditingId(
                typeof parsed.editingId === "number" ||
                  typeof parsed.editingId === "string"
                  ? parsed.editingId
                  : null
              );
              if (
                parsed.activeLang === "en" ||
                parsed.activeLang === "ur" ||
                parsed.activeLang === "hi"
              ) {
                setActiveLang(parsed.activeLang);
              }
              setTab("new");
              setDraftStatus("Unsaved draft restored");
            }
          }
        }
      } catch {
        // ignore corrupted storage
      }

      hydratedRef.current = true;

      try {
        const res = await apiFetch("/api/admin/fatwas");
        if (!res.ok) throw new Error("Failed");
        const data = (await res.json()) as { items?: FatwaRecord[] };
        if (!mounted) return;
        const list = data.items ?? [];
        setItems(list);
        setLoading(false);
        if (!restoredFromMemory) {
          setForm((prev) =>
            prev.fatwaNumber
              ? prev
              : { ...prev, fatwaNumber: String(100 + list.length + 1) }
          );
        }
      } catch {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void init();
    return () => {
      mounted = false;
    };
  }, []);

  // Auto-save typed text to localStorage whenever form changes
  useEffect(() => {
    latestSnapshotRef.current = {
      editingId,
      activeLang,
      form,
      savedAt: Date.now(),
    };

    if (!hydratedRef.current) return;

    const timer = setTimeout(() => {
      try {
        if (hasTypedContent(form)) {
          localStorage.setItem(
            AUTOSAVE_KEY,
            JSON.stringify(latestSnapshotRef.current)
          );
          setDraftStatus("Auto-saved");
        } else {
          localStorage.removeItem(AUTOSAVE_KEY);
          setDraftStatus("");
        }
      } catch {
        // ignore quota errors
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [form, activeLang, editingId]);

  // Flush synchronously before tab close or refresh
  useEffect(() => {
    const flushNow = () => {
      if (!hydratedRef.current) return;
      try {
        const snap = latestSnapshotRef.current;
        if (hasTypedContent(snap.form)) {
          localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(snap));
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener("beforeunload", flushNow);
    window.addEventListener("pagehide", flushNow);
    return () => {
      window.removeEventListener("beforeunload", flushNow);
      window.removeEventListener("pagehide", flushNow);
    };
  }, []);

  const startNewPost = () => {
    setTab("new");
  };

  const resetForFreshPost = () => {
    clearSavedDraft();
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      fatwaNumber: String(100 + items.length + 1),
    });
    setTab("new");
  };

  const startEdit = (item: FatwaRecord) => {
    setEditingId(item.id);
    setForm({
      fatwaNumber: item.fatwaNumber || "",
      category: item.category || "general",
      questionTitleEn: item.questionTitleEn || "",
      questionTitleUr: item.questionTitleUr || "",
      questionTitleHi: item.questionTitleHi || "",
      questionEn: item.questionEn || "",
      questionUr: item.questionUr || "",
      questionHi: item.questionHi || "",
      answerEn: item.answerEn || "",
      answerUr: item.answerUr || "",
      answerHi: item.answerHi || "",
    });
    if (item.questionTitleUr && !item.questionTitleEn) {
      setActiveLang("ur");
    } else if (item.questionTitleHi && !item.questionTitleEn) {
      setActiveLang("hi");
    } else {
      setActiveLang("en");
    }
    setTab("new");
  };

  const submitFatwa = async (targetStatus: "published" | "draft") => {
    if (!form.fatwaNumber.trim()) {
      showToast("Please enter a Fatwa Number.", "error");
      return;
    }
    const hasTitle =
      form.questionTitleEn.trim() ||
      form.questionTitleUr.trim() ||
      form.questionTitleHi.trim();
    if (!hasTitle) {
      showToast("Please enter a Question Title.", "error");
      return;
    }

    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/admin/fatwas/${editingId}`
        : "/api/admin/fatwas";
      const method = editingId ? "PATCH" : "POST";
      const res = await apiFetch(endpoint, {
        method,
        body: JSON.stringify({
          ...form,
          status: targetStatus,
          featured: false,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not save Fatwa.");
      }

      clearSavedDraft();
      showToast(
        targetStatus === "published"
          ? editingId
            ? "Fatwa updated and published!"
            : "Fatwa published live on website!"
          : "Saved as draft.",
        "success"
      );

      const updatedList = await loadFatwas();
      setEditingId(null);
      setForm({
        ...EMPTY_FORM,
        fatwaNumber: String(100 + updatedList.length + 1),
      });
      setTab("old");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item: FatwaRecord) => {
    const next = item.status === "published" ? "draft" : "published";
    try {
      const res = await apiFetch(`/api/admin/fatwas/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) throw new Error();
      showToast(
        next === "published" ? "Fatwa published live." : "Moved to draft.",
        "success"
      );
      await loadFatwas();
    } catch {
      showToast("Could not update status.", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/admin/fatwas/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      showToast("Fatwa deleted.", "success");
      setDeleteTarget(null);
      await loadFatwas();
    } catch {
      showToast("Could not delete Fatwa.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const langSuffix =
    activeLang === "en" ? "En" : activeLang === "ur" ? "Ur" : "Hi";
  const titleKey = `questionTitle${langSuffix}` as keyof FatwaFormState;
  const questionKey = `question${langSuffix}` as keyof FatwaFormState;
  const answerKey = `answer${langSuffix}` as keyof FatwaFormState;

  const getFatwaTitle = (item: FatwaRecord) =>
    item.questionTitleEn ||
    item.questionTitleUr ||
    item.questionTitleHi ||
    `Fatwa #${item.fatwaNumber}`;

  const filteredItems = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.fatwaNumber.toLowerCase().includes(q) ||
      getFatwaTitle(item).toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Clean Two-Button Switcher: New Post | Old Posts */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:inline-flex gap-2 bg-[#F3F1EC] p-1 rounded-full border border-[#E2DFD7]">
          <button
            type="button"
            onClick={startNewPost}
            className={`rounded-full px-6 py-2 text-xs sm:text-sm font-medium transition-colors ${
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
            className={`rounded-full px-6 py-2 text-xs sm:text-sm font-medium transition-colors ${
              tab === "old"
                ? "bg-[#0F2F22] text-white"
                : "text-[#141715] hover:bg-white/70"
            }`}
          >
            Old Posts ({items.length})
          </button>
        </div>

        {tab === "new" && draftStatus && (
          <div className="flex items-center gap-2.5 text-xs text-[#525B56]">
            <span>{draftStatus}</span>
            <button
              type="button"
              onClick={resetForFreshPost}
              className="rounded-full border border-[#E2DFD7] bg-white px-3 py-1 text-[11px] font-medium text-[#525B56] hover:text-[#141715]"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {tab === "new" ? (
        <div className="rounded-2xl border border-[#EAE7E0] bg-white p-5 sm:p-7 space-y-6">
          {(editingId || draftStatus) && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE7E0] pb-4">
              <h3 className="text-sm font-semibold text-[#0F2F22]">
                {editingId
                  ? `Editing Fatwa #${form.fatwaNumber}`
                  : "Saved Draft Ready"}
              </h3>
              <button
                type="button"
                onClick={resetForFreshPost}
                className="rounded-full border border-[#E2DFD7] px-3.5 py-1 text-xs font-medium text-[#525B56] hover:bg-[#F3F1EC]"
              >
                {editingId ? "Cancel Edit" : "Start Blank"}
              </button>
            </div>
          )}

          {/* Fatwa Number & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#525B56] mb-1.5">
                Fatwa Number *
              </label>
              <input
                type="text"
                required
                value={form.fatwaNumber}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fatwaNumber: e.target.value }))
                }
                placeholder="e.g. 101"
                className="w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-base sm:text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525B56] mb-1.5">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
                className="w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-base sm:text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none"
              >
                {FATWA_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c] || c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Language Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#525B56]">
              Writing Language (fill one or multiple languages):
            </span>
            <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#E2DFD7] bg-[#F3F1EC] p-1">
              {(
                [
                  { code: "en", label: "English" },
                  { code: "ur", label: "اردو (Urdu)" },
                  { code: "hi", label: "हिन्दी (Hindi)" },
                ] as { code: Locale; label: string }[]
              ).map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setActiveLang(l.code)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    activeLang === l.code
                      ? "bg-[#0F2F22] text-white"
                      : "text-[#525B56] hover:text-[#141715]"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question Title */}
          <div>
            <label className="block text-xs font-medium text-[#525B56] mb-1.5">
              Question Title / Heading ({activeLang.toUpperCase()}) *
            </label>
            <input
              type="text"
              dir={activeLang === "ur" ? "rtl" : "ltr"}
              value={String(form[titleKey] ?? "")}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, [titleKey]: e.target.value }))
              }
              placeholder={
                activeLang === "ur"
                  ? "مسئلہ کا عنوان لکھیں..."
                  : activeLang === "hi"
                    ? "प्रश्न का शीर्षक लिखें..."
                    : "Enter the fatwa title or topic..."
              }
              className={`w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-base text-[#141715] focus:border-[#0F2F22] focus:outline-none ${
                activeLang === "ur" ? "font-urdu-body" : "sm:text-sm"
              }`}
            />
          </div>

          {/* Question (Istifta) */}
          <RichTextEditor
            key={`q-${activeLang}-${editingId ?? "new"}`}
            label={`Question / Sawal (${activeLang.toUpperCase()})`}
            value={String(form[questionKey] ?? "")}
            onChange={(html) =>
              setForm((prev) => ({ ...prev, [questionKey]: html }))
            }
            defaultDir={activeLang === "ur" ? "rtl" : "ltr"}
            placeholder={
              activeLang === "ur"
                ? "سوال یہاں تحریر کریں..."
                : "Write the question asked..."
            }
          />

          {/* Detailed Answer (Al-Jawab) */}
          <RichTextEditor
            key={`a-${activeLang}-${editingId ?? "new"}`}
            label={`Detailed Answer / Al-Jawab (${activeLang.toUpperCase()})`}
            value={String(form[answerKey] ?? "")}
            onChange={(html) =>
              setForm((prev) => ({ ...prev, [answerKey]: html }))
            }
            defaultDir={activeLang === "ur" ? "rtl" : "ltr"}
            placeholder={
              activeLang === "ur"
                ? "تفصیلی جواب یہاں تحریر کریں..."
                : "Write the formatted Fatwa answer..."
            }
          />

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#EAE7E0]">
            <button
              type="button"
              disabled={saving}
              onClick={() => submitFatwa("draft")}
              className="rounded-full border border-[#D7DBD8] bg-white px-5 py-2.5 text-xs sm:text-sm font-medium text-[#525B56] hover:bg-[#F3F1EC] disabled:opacity-50"
            >
              Save as Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => submitFatwa("published")}
              className="rounded-full border border-[#0F2F22] bg-[#0F2F22] px-7 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-[#091F16] disabled:opacity-50"
            >
              {saving
                ? "Publishing..."
                : editingId
                  ? "Update & Publish Fatwa"
                  : "Publish Fatwa Now"}
            </button>
          </div>
        </div>
      ) : (
        /* Old Posts View */
        <div className="rounded-2xl border border-[#EAE7E0] bg-white overflow-hidden">
          <div className="border-b border-[#EAE7E0] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-[#0F2F22]">
              Previous Posts ({items.length})
            </h3>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Fatwa # or title..."
              className="w-full sm:w-64 rounded-full border border-[#D7DBD8] bg-[#FAF9F6] px-4 py-2 text-base sm:text-xs text-[#141715] focus:border-[#0F2F22] focus:outline-none"
            />
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-[#7C847F]">
              Loading previous posts...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-[#525B56]">
                {items.length === 0
                  ? "No Fatwas have been posted yet."
                  : "No posts match your search."}
              </p>
              {items.length === 0 && (
                <button
                  type="button"
                  onClick={resetForFreshPost}
                  className="rounded-full bg-[#0F2F22] text-white px-5 py-2 text-xs font-medium"
                >
                  + Create First Post
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#EAE7E0]">
              {filteredItems.map((item) => {
                const isPub = item.status === "published";
                return (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F6]"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full font-mono-code font-semibold px-2.5 py-0.5 bg-[#EEF4F1] text-[#0F2F22] border border-[#0F2F22]/20">
                          Fatwa #{item.fatwaNumber}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-medium ${
                            isPub
                              ? "bg-[#0F2F22] text-white"
                              : "bg-[#F3F1EC] text-[#525B56] border border-[#D7DBD8]"
                          }`}
                        >
                          {isPub ? "Published" : "Draft"}
                        </span>
                        <span className="text-[#B59B6B] font-medium">
                          {CATEGORY_LABELS[item.category] || item.category}
                        </span>
                        {item.publishedAt && (
                          <span className="text-[#7C847F]">
                            {new Date(item.publishedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm sm:text-base font-semibold text-[#141715] truncate">
                        {getFatwaTitle(item)}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isPub && item.slug && (
                        <Link
                          href={`/en/fatwas/${item.slug}`}
                          target="_blank"
                          className="rounded-full border border-[#D7DBD8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F2F22] hover:bg-[#EEF4F1]"
                        >
                          View Live
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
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
        title="Delete Post"
        description={`Are you sure you want to delete "${
          deleteTarget ? getFatwaTitle(deleteTarget) : ""
        }"?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
