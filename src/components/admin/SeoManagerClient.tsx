"use client";

import React, { useEffect, useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { FileUploadField } from "./FileUploadField";

interface SeoEntry {
  id: number;
  pageKey: string;
  slug: string;
  metaTitleEn: string;
  metaTitleUr: string;
  metaTitleHi: string;
  metaDescriptionEn: string;
  metaDescriptionUr: string;
  metaDescriptionHi: string;
  ogImageUrl: string;
  noIndex: boolean;
}

export function SeoManagerClient() {
  const { showToast } = useToast();
  const [entries, setEntries] = useState<SeoEntry[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>("home");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/seo")
      .then((r) => r.json())
      .then((d: { items?: SeoEntry[] }) => {
        if (d.items?.length) {
          setEntries(d.items);
          setSelectedKey(d.items[0].pageKey);
        }
      })
      .catch(() => showToast("Failed to load SEO settings.", "error"));
  }, [showToast]);

  const current = entries.find((e) => e.pageKey === selectedKey);

  const updateCurrent = (patch: Partial<SeoEntry>) => {
    setEntries((prev) =>
      prev.map((e) => (e.pageKey === selectedKey ? { ...e, ...patch } : e))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(current),
      });
      if (!res.ok) throw new Error();
      showToast(`SEO metadata updated for "${current.pageKey}".`, "success");
    } catch {
      showToast("Failed to save SEO settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 border border-[#D7DBD8] bg-white divide-y divide-[#E8E4DA]">
        {entries.map((entry) => (
          <button
            key={entry.pageKey}
            type="button"
            onClick={() => setSelectedKey(entry.pageKey)}
            className={`w-full text-start px-4 py-3 text-xs font-medium flex items-center justify-between ${
              entry.pageKey === selectedKey
                ? "bg-[#133827] text-white"
                : "text-[#1C1F1D] hover:bg-[#F9F7F2]"
            }`}
          >
            <span className="uppercase tracking-wider">{entry.pageKey}</span>
            <span className="opacity-70 font-mono-code">
              /{entry.slug}
            </span>
          </button>
        ))}
      </div>

      <div className="lg:col-span-8">
        {current && (
          <form
            onSubmit={handleSave}
            className="border border-[#D7DBD8] bg-white p-6 space-y-5"
          >
            <h2 className="text-base font-semibold text-[#133827] uppercase tracking-wider">
              SEO Settings: {current.pageKey}
            </h2>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A524D] mb-1">
                  Meta Title (English)
                </label>
                <input
                  type="text"
                  value={current.metaTitleEn}
                  onChange={(e) => updateCurrent({ metaTitleEn: e.target.value })}
                  className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A524D] mb-1">
                  Meta Description (English)
                </label>
                <textarea
                  rows={2}
                  value={current.metaDescriptionEn}
                  onChange={(e) =>
                    updateCurrent({ metaDescriptionEn: e.target.value })
                  }
                  className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A524D] mb-1">
                  Meta Title (Urdu)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={current.metaTitleUr}
                  onChange={(e) => updateCurrent({ metaTitleUr: e.target.value })}
                  className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs font-urdu-body"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A524D] mb-1">
                  Meta Description (Urdu)
                </label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={current.metaDescriptionUr}
                  onChange={(e) =>
                    updateCurrent({ metaDescriptionUr: e.target.value })
                  }
                  className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs font-urdu-body"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A524D] mb-1">
                  Meta Title (Hindi)
                </label>
                <input
                  type="text"
                  value={current.metaTitleHi}
                  onChange={(e) => updateCurrent({ metaTitleHi: e.target.value })}
                  className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A524D] mb-1">
                  Meta Description (Hindi)
                </label>
                <textarea
                  rows={2}
                  value={current.metaDescriptionHi}
                  onChange={(e) =>
                    updateCurrent({ metaDescriptionHi: e.target.value })
                  }
                  className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
                />
              </div>

              <FileUploadField
                label="Open Graph Share Image"
                value={current.ogImageUrl}
                onChange={(url) => updateCurrent({ ogImageUrl: url })}
                category="general"
                accept="image/*"
              />

              <label className="flex items-center gap-2 text-xs text-[#1C1F1D]">
                <input
                  type="checkbox"
                  checked={current.noIndex}
                  onChange={(e) => updateCurrent({ noIndex: e.target.checked })}
                  className="accent-[#133827]"
                />
                Prevent search engine indexing (noindex)
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="border border-[#133827] bg-[#133827] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#0D281B] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save SEO Settings"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

