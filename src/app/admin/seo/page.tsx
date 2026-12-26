import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { SeoManagerClient } from "@/components/admin/SeoManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const admin = await requireAdminPage();
  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="SEO & Indexing Management"
    >
      <SeoManagerClient />
    </AdminShell>
  );
}

