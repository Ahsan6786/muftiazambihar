"use client";

import React, { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";

export interface ShowcaseItem {
  id: number;
  title: string;
  subtitle?: string;
  imageUrl: string;
  isContain?: boolean;
}

interface MediaShowcaseClientProps {
  items: ShowcaseItem[];
  dict: Dictionary;
}

export function MediaShowcaseClient({ items, dict }: MediaShowcaseClientProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIdx(null);
      if (e.key === "ArrowRight")
        setActiveIdx((p) => (p === null ? null : (p + 1) % items.length));
      if (e.key === "ArrowLeft")
        setActiveIdx((p) =>
          p === null ? null : (p - 1 + items.length) % items.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, items.length]);

  const active = activeIdx !== null ? items[activeIdx] : null;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className="group text-start border border-[#EAE7E0] bg-white overflow-hidden hover:border-[#0F2F22] transition-colors"
          >
            <div
              className={`aspect-[4/5] overflow-hidden border-b border-[#EAE7E0] ${
                item.isContain ? "bg-white p-3" : "bg-[#F3F1EC]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.02] ${
                  item.isContain
                    ? "object-contain"
                    : "object-cover object-top"
                }`}
              />
            </div>
            <div className="p-4 space-y-1">
              {item.subtitle && (
                <p className="text-[11px] uppercase tracking-[0.1em] text-[#B59B6B] font-semibold">
                  {item.subtitle}
                </p>
              )}
              <h3 className="font-display text-base sm:text-lg font-semibold text-[#0F2F22]">
                {item.title}
              </h3>
            </div>
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-3xl w-full bg-[#FAF9F6] border border-[#E2DFD7] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-lg font-semibold text-[#0F2F22] truncate">
                {active.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveIdx(null)}
                className="btn-apple-secondary btn-apple-sm"
              >
                {dict.gallery.closeLightbox}
              </button>
            </div>
            <div className="bg-[#F3F1EC] overflow-hidden flex items-center justify-center p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.imageUrl}
                alt={active.title}
                className="max-h-[72vh] w-full object-contain"
              />
            </div>
            {items.length > 1 && (
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((p) =>
                      p === null ? 0 : (p - 1 + items.length) % items.length
                    )
                  }
                  className="btn-apple-secondary btn-apple-sm"
                >
                  {dict.site.previous}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((p) =>
                      p === null ? 0 : (p + 1) % items.length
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
    </>
  );
}
