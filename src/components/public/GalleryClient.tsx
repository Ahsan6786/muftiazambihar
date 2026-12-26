"use client";

import React, { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localizeMetaValue, pickLocalized } from "@/i18n/utils";
import { EmptyArchiveState } from "./EmptyArchiveState";

export interface GalleryItemRecord {
  id: number;
  slug: string;
  category: "historical_photo" | "recent_photo" | "scanned_document";
  titleEn: string;
  titleUr: string;
  titleHi: string;
  captionEn: string;
  captionUr: string;
  captionHi: string;
  year: string;
  location: string;
  imageUrl: string;
  documentUrl: string;
}

interface GalleryClientProps {
  locale: Locale;
  dict: Dictionary;
  items: GalleryItemRecord[];
}

export function GalleryClient({ locale, dict, items }: GalleryClientProps) {
  const [filter, setFilter] = useState<string>("all");
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const filtered =
    filter === "all"
      ? items
      : items.filter((item) => item.category === filter);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIdx(null);
      if (e.key === "ArrowRight")
        setActiveIdx((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      if (e.key === "ArrowLeft")
        setActiveIdx((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, filtered.length]);

  const tabs = [
    { key: "all", label: dict.gallery.allItems },
    { key: "recent_photo", label: dict.gallery.recentPhoto },
    { key: "scanned_document", label: dict.gallery.scannedDocument },
    { key: "historical_photo", label: dict.gallery.historicalPhoto },
  ];

  const activeItem = activeIdx !== null ? filtered[activeIdx] : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setFilter(tab.key);
              setActiveIdx(null);
            }}
            className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium border transition-colors ${
              filter === tab.key
                ? "border-[#FAF9F6] bg-[#FAF9F6] text-[#0F2F22] font-semibold"
                : "border-[#2C614B] bg-[#163E2E] text-[#DCE5E0] hover:border-[#FAF9F6]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyArchiveState
          title={dict.gallery.emptyTitle}
          description={dict.gallery.emptyDesc}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item, idx) => {
            const title = pickLocalized(
              item as unknown as Record<string, unknown>,
              "title",
              locale
            );
            const caption = pickLocalized(
              item as unknown as Record<string, unknown>,
              "caption",
              locale
            );
            const isAwardOrDoc =
              item.category === "scanned_document" ||
              item.imageUrl.includes("award");

            return (
              <figure
                key={item.id}
                className="border border-[#EAE7E0] bg-white flex flex-col overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`block w-full aspect-[4/5] overflow-hidden border-b border-[#EAE7E0] text-start focus:outline-none ${
                    isAwardOrDoc ? "bg-white p-3" : "bg-[#F3F1EC]"
                  }`}
                >
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
                      alt={title}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full transition-transform duration-300 hover:scale-[1.02] ${
                        isAwardOrDoc
                          ? "object-contain"
                          : "object-cover object-top"
                      }`}
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-[#6C746E] p-6 text-center text-xs">
                      {title}
                    </div>
                  )}
                </button>
                <figcaption className="p-5 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    {(item.year || item.location) && (
                      <p className="text-[11px] uppercase tracking-[0.12em] text-[#8B734B] font-semibold">
                        {[
                          item.year,
                          localizeMetaValue(item.location, locale),
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    )}
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#133827]">
                      {title}
                    </h3>
                    {caption && (
                      <p className="mt-1.5 text-sm text-[#4A524D] line-clamp-2">
                        {caption}
                      </p>
                    )}
                  </div>
                  {item.documentUrl && (
                    <a
                      href={item.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-apple-secondary btn-apple-sm w-fit mt-2"
                    >
                      {dict.site.downloadPdf}
                    </a>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-4xl w-full bg-[#F9F7F2] border border-[#DDD8CD] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-xl font-semibold text-[#133827] truncate">
                {pickLocalized(
                  activeItem as unknown as Record<string, unknown>,
                  "title",
                  locale
                )}
              </h3>
              <button
                type="button"
                onClick={() => setActiveIdx(null)}
                className="btn-apple-secondary btn-apple-sm"
              >
                {dict.gallery.closeLightbox}
              </button>
            </div>

            {activeItem.imageUrl && (
              <div className="bg-[#F2EFE7] p-2 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeItem.imageUrl}
                  alt={pickLocalized(
                    activeItem as unknown as Record<string, unknown>,
                    "title",
                    locale
                  )}
                  className="max-h-[68vh] w-full object-contain"
                />
              </div>
            )}

            <p className="text-sm text-[#4A524D]">
              {pickLocalized(
                activeItem as unknown as Record<string, unknown>,
                "caption",
                locale
              )}
            </p>

            {filtered.length > 1 && (
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((prev) =>
                      prev === null
                        ? 0
                        : (prev - 1 + filtered.length) % filtered.length
                    )
                  }
                  className="btn-apple-secondary btn-apple-sm"
                >
                  {dict.site.previous}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((prev) =>
                      prev === null ? 0 : (prev + 1) % filtered.length
                    )
                  }
                  className="btn-apple-secondary btn-apple-sm"
                >
                  {dict.site.next}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
