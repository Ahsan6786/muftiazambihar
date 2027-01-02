import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: {
    absolute: "Admin Panel | Mufti-Azam-e-Bihar Archive",
  },
  description:
    "Authorized editorial administration workspace for the official digital archive of Mufti Muhammad Sanaullah Khan Sanaul Quadri, Sitamarhi.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
