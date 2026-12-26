"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { FileUploadField } from "./FileUploadField";
import { ResourceManager } from "./ResourceManager";
import type { HonorificTitle } from "@/db/schema";

interface SiteProfilePayload {
  fullNameEn: string;
  fullNameUr: string;
  fullNameHi: string;
  honorificTitles: HonorificTitle[];
  heroSubtitleEn: string;
  heroSubtitleUr: string;
  heroSubtitleHi: string;
  shortIntroEn: string;
  shortIntroUr: string;
  shortIntroHi: string;
  portraitUrl: string;
  phones: string[];
  email: string;
  officeAddressEn: string;
  officeAddressUr: string;
  officeAddressHi: string;
  villageAddressEn: string;
  villageAddressUr: string;
  villageAddressHi: string;
  officeHoursEn: string;
  officeHoursUr: string;
  officeHoursHi: string;
  mapEmbedUrl: string;
}

export function BiographyProfileManager() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<SiteProfilePayload | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/profile")
      .then((r) => r.json())
      .then((d: { profile?: SiteProfilePayload }) => {
        if (d.profile) setProfile(d.profile);
      })
      .catch(() => showToast("Could not load scholar profile.", "error"));
  }, [showToast]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) throw new Error("Failed to save profile.");
      showToast("Scholar profile & titles saved.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Scholar Profile & Portrait Editor */}
      {profile && (
        <form
          onSubmit={saveProfile}
          className="border border-[#D7DBD8] bg-white p-6 space-y-6"
        >
          <div className="border-b border-[#E8E4DA] pb-4">
            <h2 className="text-base font-semibold text-[#133827]">
              Scholar Profile, Portrait & Honorific Titles
            </h2>
            <p className="text-xs text-[#4A524D] mt-0.5">
              Controls the homepage hero portrait, multilingual full name, titles, and introduction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Full Name (English)
              </label>
              <input
                type="text"
                required
                value={profile.fullNameEn}
                onChange={(e) =>
                  setProfile({ ...profile, fullNameEn: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Full Name (Urdu)
              </label>
              <input
                type="text"
                dir="rtl"
                value={profile.fullNameUr}
                onChange={(e) =>
                  setProfile({ ...profile, fullNameUr: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-sm font-urdu-body"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Full Name (Hindi)
              </label>
              <input
                type="text"
                value={profile.fullNameHi}
                onChange={(e) =>
                  setProfile({ ...profile, fullNameHi: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <FileUploadField
            label="Official Portrait Photograph"
            value={profile.portraitUrl}
            onChange={(url) => setProfile({ ...profile, portraitUrl: url })}
            category="portrait"
            accept="image/*"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Hero Subtitle (English)
              </label>
              <textarea
                rows={3}
                value={profile.heroSubtitleEn}
                onChange={(e) =>
                  setProfile({ ...profile, heroSubtitleEn: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Hero Subtitle (Urdu)
              </label>
              <textarea
                rows={3}
                dir="rtl"
                value={profile.heroSubtitleUr}
                onChange={(e) =>
                  setProfile({ ...profile, heroSubtitleUr: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs font-urdu-body"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Hero Subtitle (Hindi)
              </label>
              <textarea
                rows={3}
                value={profile.heroSubtitleHi}
                onChange={(e) =>
                  setProfile({ ...profile, heroSubtitleHi: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Short Introduction (English)
              </label>
              <textarea
                rows={4}
                value={profile.shortIntroEn}
                onChange={(e) =>
                  setProfile({ ...profile, shortIntroEn: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Short Introduction (Urdu)
              </label>
              <textarea
                rows={4}
                dir="rtl"
                value={profile.shortIntroUr}
                onChange={(e) =>
                  setProfile({ ...profile, shortIntroUr: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs font-urdu-body"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Short Introduction (Hindi)
              </label>
              <textarea
                rows={4}
                value={profile.shortIntroHi}
                onChange={(e) =>
                  setProfile({ ...profile, shortIntroHi: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Honorific Titles */}
          <div className="space-y-3 border-t border-[#E8E4DA] pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#133827]">
                Islamic Titles & Designations
              </label>
              <button
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    honorificTitles: [
                      ...profile.honorificTitles,
                      { en: "", ur: "", hi: "" },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 border border-[#D7DBD8] bg-[#F9F7F2] px-2.5 py-1 text-xs text-[#133827]"
              >
                <Plus className="w-3.5 h-3.5" /> Add Title
              </button>
            </div>
            {profile.honorificTitles.map((t, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-10 gap-2 items-center"
              >
                <input
                  type="text"
                  placeholder="English"
                  value={t.en}
                  onChange={(e) => {
                    const next = [...profile.honorificTitles];
                    next[idx] = { ...next[idx], en: e.target.value };
                    setProfile({ ...profile, honorificTitles: next });
                  }}
                  className="sm:col-span-3 border border-[#D7DBD8] bg-[#F9F7F2] px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  dir="rtl"
                  placeholder="اردو"
                  value={t.ur}
                  onChange={(e) => {
                    const next = [...profile.honorificTitles];
                    next[idx] = { ...next[idx], ur: e.target.value };
                    setProfile({ ...profile, honorificTitles: next });
                  }}
                  className="sm:col-span-3 border border-[#D7DBD8] bg-[#F9F7F2] px-2.5 py-1.5 text-xs font-urdu-body"
                />
                <input
                  type="text"
                  placeholder="हिन्दी"
                  value={t.hi}
                  onChange={(e) => {
                    const next = [...profile.honorificTitles];
                    next[idx] = { ...next[idx], hi: e.target.value };
                    setProfile({ ...profile, honorificTitles: next });
                  }}
                  className="sm:col-span-3 border border-[#D7DBD8] bg-[#F9F7F2] px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = profile.honorificTitles.filter(
                      (_, i) => i !== idx
                    );
                    setProfile({ ...profile, honorificTitles: next });
                  }}
                  className="sm:col-span-1 border border-[#D7DBD8] p-1.5 text-[#8C2D2D] hover:bg-[#F9ECEC] flex justify-center"
                  title="Remove Title"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="border border-[#133827] bg-[#133827] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#0D281B] disabled:opacity-50"
            >
              {saving ? "Saving Profile..." : "Save Scholar Profile"}
            </button>
          </div>
        </form>
      )}

      {/* Biography Sections CRUD */}
      <ResourceManager
        title="Biography Sections"
        subtitle="Manage structured biographical chapters in English, Urdu, and Hindi."
        apiBase="/api/admin/biography"
        defaultValues={{
          titleEn: "",
          titleUr: "",
          titleHi: "",
          periodLabel: "",
          contentEn: "",
          contentUr: "",
          contentHi: "",
          imageUrl: "",
          sortOrder: 0,
          status: "draft",
          featured: false,
          publishedAt: "",
        }}
        fields={[
          { type: "localized-text", baseKey: "title", label: "Section Title" },
          {
            type: "text",
            key: "periodLabel",
            label: "Period / Era Label (e.g. 1982 – Present)",
          },
          {
            type: "localized-richtext",
            baseKey: "content",
            label: "Biographical Narrative",
          },
          {
            type: "file",
            key: "imageUrl",
            label: "Section Image (Optional)",
            category: "historical_photo",
            accept: "image/*",
          },
          { type: "number", key: "sortOrder", label: "Display Sort Order" },
        ]}
        titleKeys={["titleEn", "titleUr", "titleHi"]}
        metaKeys={["periodLabel"]}
        fallbackTitle="Biography Section"
      />
    </div>
  );
}

