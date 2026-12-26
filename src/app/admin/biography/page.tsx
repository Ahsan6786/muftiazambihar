import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { BiographyProfileManager } from "@/components/admin/BiographyProfileManager";

export const dynamic = "force-dynamic";

export default async function AdminBiographyPage() {
  const admin = await requireAdminPage();
  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="Biography & Scholar Profile"
    >
      <BiographyProfileManager />
    </AdminShell>
  );
}

