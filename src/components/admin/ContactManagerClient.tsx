"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, Check } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface ContactProfile {
  fullNameEn: string;
  fullNameUr: string;
  fullNameHi: string;
  honorificTitles: unknown[];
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

interface InquiryItem {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export function ContactManagerClient() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<ContactProfile | null>(null);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [pRes, iRes] = await Promise.all([
        fetch("/api/admin/profile"),
        fetch("/api/admin/inquiries"),
      ]);
      const pData = (await pRes.json()) as { profile?: ContactProfile };
      const iData = (await iRes.json()) as { items?: InquiryItem[] };
      if (pData.profile) setProfile(pData.profile);
      setInquiries(iData.items ?? []);
    } catch {
      showToast("Failed to load contact information.", "error");
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/admin/profile"), fetch("/api/admin/inquiries")])
      .then(async ([pRes, iRes]) => {
        const pData = (await pRes.json()) as { profile?: ContactProfile };
        const iData = (await iRes.json()) as { items?: InquiryItem[] };
        if (active) {
          if (pData.profile) setProfile(pData.profile);
          setInquiries(iData.items ?? []);
        }
      })
      .catch(() => {
        if (active) showToast("Failed to load contact information.", "error");
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const saveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) throw new Error();
      showToast("Contact information updated.", "success");
    } catch {
      showToast("Failed to update contact details.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleRead = async (inq: InquiryItem) => {
    await fetch(`/api/admin/inquiries/${inq.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !inq.isRead }),
    });
    await loadData();
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await fetch(`/api/admin/inquiries/${deleteId}`, { method: "DELETE" });
    setDeleteId(null);
    showToast("Inquiry removed.", "success");
    await loadData();
  };

  return (
    <div className="space-y-8">
      {profile && (
        <form
          onSubmit={saveContact}
          className="border border-[#D7DBD8] bg-white p-6 space-y-5"
        >
          <h2 className="text-base font-semibold text-[#133827]">
            Official Contact & Address Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Phone Numbers (comma-separated)
              </label>
              <input
                type="text"
                value={profile.phones.join(", ")}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    phones: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs font-mono-code"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Official Email (Optional)
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) =>
                  setProfile({ ...profile, email: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Office Address (English)
              </label>
              <textarea
                rows={2}
                value={profile.officeAddressEn}
                onChange={(e) =>
                  setProfile({ ...profile, officeAddressEn: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Office Address (Urdu)
              </label>
              <textarea
                rows={2}
                dir="rtl"
                value={profile.officeAddressUr}
                onChange={(e) =>
                  setProfile({ ...profile, officeAddressUr: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs font-urdu-body"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Office Address (Hindi)
              </label>
              <textarea
                rows={2}
                value={profile.officeAddressHi}
                onChange={(e) =>
                  setProfile({ ...profile, officeAddressHi: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Village Address (English)
              </label>
              <textarea
                rows={2}
                value={profile.villageAddressEn}
                onChange={(e) =>
                  setProfile({ ...profile, villageAddressEn: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Village Address (Urdu)
              </label>
              <textarea
                rows={2}
                dir="rtl"
                value={profile.villageAddressUr}
                onChange={(e) =>
                  setProfile({ ...profile, villageAddressUr: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs font-urdu-body"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A524D] mb-1">
                Village Address (Hindi)
              </label>
              <textarea
                rows={2}
                value={profile.villageAddressHi}
                onChange={(e) =>
                  setProfile({ ...profile, villageAddressHi: e.target.value })
                }
                className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A524D] mb-1">
              Google Maps Embed URL (Optional)
            </label>
            <input
              type="url"
              value={profile.mapEmbedUrl}
              onChange={(e) =>
                setProfile({ ...profile, mapEmbedUrl: e.target.value })
              }
              placeholder="https://www.google.com/maps/embed?..."
              className="w-full border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="border border-[#133827] bg-[#133827] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#0D281B] disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Contact Information"}
            </button>
          </div>
        </form>
      )}

      {/* Inquiries Inbox */}
      <div className="border border-[#D7DBD8] bg-white">
        <div className="border-b border-[#E8E4DA] px-6 py-4">
          <h2 className="text-sm font-semibold text-[#133827]">
            Received Contact Inquiries ({inquiries.length})
          </h2>
        </div>
        {inquiries.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#6C746E]">
            No inquiries received yet.
          </div>
        ) : (
          <div className="divide-y divide-[#E8E4DA]">
            {inquiries.map((inq) => (
              <div key={inq.id} className="p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className={`px-2 py-0.5 border font-medium ${
                        inq.isRead
                          ? "border-[#D7DBD8] text-[#6C746E]"
                          : "border-[#133827] bg-[#EBF1EE] text-[#133827]"
                      }`}
                    >
                      {inq.isRead ? "Read" : "New"}
                    </span>
                    <strong className="text-sm text-[#1C1F1D]">{inq.subject}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleRead(inq)}
                      className="inline-flex items-center gap-1 border border-[#D7DBD8] px-2.5 py-1 text-xs text-[#133827] hover:bg-[#EBF1EE]"
                    >
                      <Check className="w-3 h-3" />
                      {inq.isRead ? "Mark Unread" : "Mark Read"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(inq.id)}
                      className="inline-flex items-center gap-1 border border-[#D7DBD8] px-2.5 py-1 text-xs text-[#8C2D2D] hover:bg-[#F9ECEC]"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#4A524D]">
                  From: <strong>{inq.name}</strong>
                  {inq.phone ? ` • ${inq.phone}` : ""}
                  {inq.email ? ` • ${inq.email}` : ""}
                  {" • "}
                  {new Date(inq.createdAt).toLocaleString()}
                </p>
                <p className="text-sm text-[#1C1F1D] bg-[#F9F7F2] p-3 border border-[#E8E4DA]">
                  {inq.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Inquiry"
        description="Are you sure you want to delete this contact inquiry?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}