import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { BiographyProfileManager } from "@/components/admin/BiographyProfileManager";

export default function AdminBiographyPage() {
  return (
    <AdminShell pageTitle="Biography & Scholar Profile">
      <BiographyProfileManager />
    </AdminShell>
  );
}

