import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContactManagerClient } from "@/components/admin/ContactManagerClient";

export default function AdminContactPage() {
  return (
    <AdminShell pageTitle="Contact Information & Inquiries">
      <ContactManagerClient />
    </AdminShell>
  );
}

