import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { MediaManagerClient } from "@/components/admin/MediaManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const admin = await requireAdminPage();
  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="Media Management Library"
    >
      <MediaManagerClient />
    </AdminShell>
  );
}

