import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { SimpleFatwaManager } from "@/components/admin/SimpleFatwaManager";

export const dynamic = "force-dynamic";

export default async function AdminFatwasPage() {
  const admin = await requireAdminPage();
  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="Admin Panel"
    >
      <SimpleFatwaManager />
    </AdminShell>
  );
}
