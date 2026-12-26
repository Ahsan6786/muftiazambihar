import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SeoManagerClient } from "@/components/admin/SeoManagerClient";

export default function AdminSeoPage() {
  return (
    <AdminShell pageTitle="SEO & Indexing Management">
      <SeoManagerClient />
    </AdminShell>
  );
}

