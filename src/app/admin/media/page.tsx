import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { MediaManagerClient } from "@/components/admin/MediaManagerClient";

export default function AdminMediaPage() {
  return (
    <AdminShell pageTitle="Media Management Library">
      <MediaManagerClient />
    </AdminShell>
  );
}

