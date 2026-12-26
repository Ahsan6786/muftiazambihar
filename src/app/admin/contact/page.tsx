import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContactManagerClient } from "@/components/admin/ContactManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminContactPage() {
  const admin = await requireAdminPage();
  return (
    <AdminShell
      userName={admin.name}
      userEmail={admin.email}
      pageTitle="Contact Information & Inquiries"
    >
      <ContactManagerClient />
    </AdminShell>
  );
}

