"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch, setSessionToken } from "@/lib/aws-api";

const ADMIN_NAV = [
  { href: "/admin", label: "Fatwas (Home)" },
  { href: "/admin/articles", label: "Articles & Photos" },
  { href: "/admin/books", label: "Books" },
  { href: "/admin/speeches", label: "Speeches & Video" },
  { href: "/admin/gallery", label: "Gallery & Photos" },
  { href: "/admin/achievements", label: "Awards" },
  { href: "/admin/biography", label: "Biography & Profile" },
  { href: "/admin/education", label: "Education" },
  { href: "/admin/teachers", label: "Teachers" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/contact", label: "Contact & Messages" },
  { href: "/admin/media", label: "Media Files" },
  { href: "/admin/seo", label: "SEO" },
];

interface AdminShellProps {
  userName?: string;
  userEmail?: string;
  pageTitle: string;
  children: React.ReactNode;
}

export function AdminShell({
  userEmail = "Mufti-Azam-e-Bihar Admin",
  pageTitle,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch("/api/auth/me")
      .then((res) => {
        if (!active) return;
        if (!res.ok) {
          setSessionToken("");
          router.replace("/admin/login");
          return;
        }
        setAuthChecked(true);
      })
      .catch(() => {
        if (active) {
          router.replace("/admin/login");
        }
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore network errors on logout
    }
    setSessionToken("");
    router.push("/admin/login");
    router.refresh();
  };

  if (!authChecked) {
    return (
      <div
        dir="ltr"
        lang="en"
        className="min-h-screen flex items-center justify-center bg-[#FAF9F6] text-[#525B56] text-sm"
      >
        Verifying admin session...
      </div>
    );
  }

  const navContent = (
    <div className="flex h-full flex-col bg-[#0D231A] text-[#FAF9F6]">
      <div className="border-b border-white/15 px-5 py-4">
        <p className="text-[10px] uppercase tracking-[0.18em] text-[#B59B6B] font-semibold">
          Admin Panel
        </p>
        <p className="mt-0.5 font-display text-lg font-semibold text-white">
          Mufti-Azam-e-Bihar
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {ADMIN_NAV.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin" ||
                pathname === "/admin/" ||
                pathname.startsWith("/admin/fatwas")
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`block rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors ${
                active
                  ? "bg-white text-[#0F2F22] font-semibold"
                  : "text-[#D6D3CB] hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/15 p-4 space-y-2.5 text-xs">
        <p className="text-[#D6D3CB] truncate">{userEmail}</p>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full rounded-full border border-white/25 px-3 py-2 text-xs font-medium text-white hover:bg-white/10 disabled:opacity-50"
        >
          {loggingOut ? "Signing out..." : "Sign Out"}
        </button>
      </div>
    </div>
  );

  return (
    <div dir="ltr" lang="en" className="min-h-screen flex bg-[#FAF9F6] text-[#141715] overflow-x-hidden">
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-60 h-full">{navContent}</div>
          <button
            type="button"
            aria-label="Close sidebar"
            className="flex-1 bg-black/45"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-[#EAE7E0] bg-white px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden rounded-full border border-[#D7DBD8] px-3.5 py-1 text-xs font-medium text-[#0F2F22]"
            >
              {sidebarOpen ? "Close" : "Menu"}
            </button>
            <h1 className="text-base sm:text-lg font-semibold text-[#0F2F22] truncate">
              {pageTitle}
            </h1>
          </div>

          <Link
            href="/en"
            target="_blank"
            className="rounded-full border border-[#D7DBD8] bg-[#FAF9F6] px-4 py-1.5 text-xs font-medium text-[#0F2F22] hover:bg-[#EEF4F1] shrink-0"
          >
            Open Website
          </Link>
        </header>

        <main className="flex-1 p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-8 max-w-4xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
