import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SimpleFatwaManager } from "@/components/admin/SimpleFatwaManager";

export default function AdminFatwasPage() {
  return (
    <AdminShell pageTitle="Fatwas">
      <SimpleFatwaManager />
    </AdminShell>
  );
}
