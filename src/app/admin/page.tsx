import React from "react";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { SimpleFatwaManager } from "@/components/admin/SimpleFatwaManager";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdminPage();

  const otherSections = [
    { label: "Books", href: "/admin/books" },
    { label: "Speeches & Video", href: "/admin/speeches" },
    { label: "Gallery & Photos", href: "/admin/gallery" },
    { label: "Awards", href: "/admin/achievements" },
    { label: "Biography & Profile", href: "/admin/biography" },
    { label: "Contact & Messages", href: "/admin/contact" },
  ];

  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="Admin Panel"
    >
      <div className="space-y-8">
        {/* Direct Fatwa Posting & Previous Posts */}
        <SimpleFatwaManager />

        {/* Simple Quick Links to Other Sections */}
        <section className="rounded-2xl border border-[#EAE7E0] bg-white p-5 space-y-3">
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
