import React from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { SimpleFatwaManager } from "@/components/admin/SimpleFatwaManager";

export default function AdminDashboardPage() {
  const otherSections = [
    { label: "Articles & Photos", href: "/admin/articles" },
    { label: "Books", href: "/admin/books" },
    { label: "Speeches & Video", href: "/admin/speeches" },
    { label: "Gallery & Photos", href: "/admin/gallery" },
    { label: "Awards", href: "/admin/achievements" },
    { label: "Biography & Profile", href: "/admin/biography" },
    { label: "Contact & Messages", href: "/admin/contact" },
  ];

  return (
    <AdminShell pageTitle="Admin Panel">
      <div className="space-y-8">
        <div className="border border-[#EAE7E0] bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#0F2F22]">
              Publish Articles & Upload Photographs
            </p>
            <p className="text-xs text-[#525B56]">
              Open Articles Manager to add articles, upload photos, set dates, preview, and publish.
            </p>
          </div>
          <Link
            href="/admin/articles"
            className="rounded-full border border-[#0F2F22] bg-[#0F2F22] px-5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#091F16]"
          >
            Open Articles & Photos
          </Link>
        </div>

        <SimpleFatwaManager />

        <section className="border border-[#EAE7E0] bg-white p-5 space-y-3">
          <h2 className="text-xs uppercase tracking-[0.14em] text-[#7C847F] font-semibold">
            Other Website Sections
          </h2>
          <div className="flex flex-wrap gap-2">
            {otherSections.map((sec) => (
              <Link
                key={sec.href}
                href={sec.href}
                className="rounded-full border border-[#E2DFD7] bg-[#FAF9F6] px-4 py-1.5 text-xs font-medium text-[#0F2F22] hover:border-[#0F2F22] hover:bg-[#EEF4F1]"
              >
                {sec.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
