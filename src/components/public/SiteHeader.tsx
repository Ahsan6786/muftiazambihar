"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_META, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

interface SiteHeaderProps {
  locale: Locale;
  dict: Dictionary;
}

const PRIMARY_NAV = [
  { key: "home", path: "" },
  { key: "biography", path: "/biography" },
  { key: "fatwas", path: "/fatwas" },
  { key: "books", path: "/books" },
  { key: "gallery", path: "/gallery" },
  { key: "contact", path: "/contact" },
] as const;

const SECONDARY_NAV = [
  { key: "education", path: "/education" },
  { key: "teachers", path: "/teachers" },
  { key: "services", path: "/services" },
  { key: "speeches", path: "/speeches" },
  { key: "achievements", path: "/achievements" },
  { key: "articles", path: "/articles" },
] as const;

export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const pathWithoutLocale = pathname.replace(/^\/(en|ur|hi)(?=\/|$)/, "") || "";

  const isActive = (itemPath: string) => {
    if (itemPath === "") {
      return pathWithoutLocale === "" || pathWithoutLocale === "/";
    }
    return (
      pathWithoutLocale === itemPath ||
      pathWithoutLocale.startsWith(`${itemPath}/`)
    );
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const isSecondaryActive = SECONDARY_NAV.some((item) => isActive(item.path));

  return (
    <header className="sticky top-0 z-40 bg-[#0F2F22] text-[#FAF9F6] border-b border-[#1A4332]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-50 focus:rounded-full focus:bg-[#FAF9F6] focus:text-[#0F2F22] focus:px-4 focus:py-2 focus:text-sm"
      >
        {dict.site.skipToContent}
      </a>

      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="h-14 flex items-center justify-between gap-4">
          {/* Desktop Minimal Navigation */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1"
          >
            {PRIMARY_NAV.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.key}
                  href={`/${locale}${item.path}`}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[#FAF9F6] text-[#0F2F22] font-semibold"
                      : "text-[#DCE5E0] hover:bg-[#194433] hover:text-white"
                  }`}
                >
                  {dict.nav[item.key]}
                </Link>
              );
            })}

            {/* Clean More Menu for Secondary Archive Pages */}
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  isSecondaryActive
                    ? "bg-[#FAF9F6] text-[#0F2F22] font-semibold"
                    : moreOpen
                      ? "bg-[#194433] text-white"
                      : "text-[#DCE5E0] hover:bg-[#194433] hover:text-white"
                }`}
              >
                {dict.site.more}
              </button>

              {moreOpen && (
                <div className="absolute start-0 mt-2 w-48 rounded-2xl border border-[#E2DFD7] bg-white p-1.5 z-50">
                  {SECONDARY_NAV.map((item) => {
                    const active = isActive(item.path);
                    return (
                      <Link
                        key={item.key}
                        href={`/${locale}${item.path}`}
                        onClick={() => setMoreOpen(false)}
                        className={`block rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors ${
                          active
                            ? "bg-[#0F2F22] text-[#FAF9F6]"
                            : "text-[#141715] hover:bg-[#F3F1EC]"
                        }`}
                      >
                        {dict.nav[item.key]}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center rounded-full border border-[#285A45] bg-[#163F2E] px-4 py-1.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#1E4F3B] min-h-[34px]"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? dict.site.menuClose : dict.site.menuOpen}
          </button>

          {/* Segmented Language Switcher */}
          <nav
            aria-label={dict.site.languageLabel}
            className="inline-flex items-center rounded-full border border-[#285A45] bg-[#0A2218] p-0.5 shrink-0"
          >
            {LOCALES.map((loc) => {
              const active = loc === locale;
              const targetHref = `/${loc}${pathWithoutLocale}`;
              return (
                <Link
                  key={loc}
                  href={targetHref}
                  hrefLang={loc}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#FAF9F6] text-[#0F2F22] font-semibold"
                      : "text-[#C8D5CE] hover:text-white"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {LOCALE_META[loc].shortLabel}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#1C4735] bg-[#0F2F22]">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto max-w-5xl px-4 py-4 grid grid-cols-2 gap-2"
          >
            {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.key}
                  href={`/${locale}${item.path}`}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium min-h-[44px] flex items-center transition-colors ${
                    active
                      ? "bg-[#FAF9F6] text-[#0F2F22] font-semibold"
                      : "bg-[#163E2E] border border-[#255742] text-[#FAF9F6] hover:bg-[#1E4F3B]"
                  }`}
                >
                  {dict.nav[item.key]}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
