import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SimpleArticleManager } from "@/components/admin/SimpleArticleManager";

export default function AdminArticlesPage() {
  return (
    <AdminShell pageTitle="Articles & Photographs">
      <SimpleArticleManager />
    </AdminShell>
  );
}
