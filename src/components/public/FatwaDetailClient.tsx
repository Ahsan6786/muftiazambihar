"use client";

import React, { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

interface FatwaDetailClientProps {
  initialLocale: Locale;
  dict: Dictionary;
  fatwa: {
    fatwaNumber: string;
    questionTitleEn: string;
    questionTitleUr: string;
    questionTitleHi: string;
    questionEn: string;
    questionUr: string;
    questionHi: string;
    answerEn: string;
    answerUr: string;
    answerHi: string;
    arabicReferences: string;
    pdfUrl: string;
  };
}

export function FatwaDetailClient({
  initialLocale,
  dict,
  fatwa,
}: FatwaDetailClientProps) {
  const [viewLang, setViewLang] = useState<Locale>(initialLocale);

  const availableLangs = (["ur", "en", "hi"] as Locale[]).filter((loc) => {
    const suffix = loc === "en" ? "En" : loc === "ur" ? "Ur" : "Hi";
    const title = fatwa[`questionTitle${suffix}` as keyof typeof fatwa];
    const q = fatwa[`question${suffix}` as keyof typeof fatwa];
    const a = fatwa[`answer${suffix}` as keyof typeof fatwa];
    return Boolean(title || q || a);
  });

  const activeLang = availableLangs.includes(viewLang)
    ? viewLang
    : availableLangs[0] || initialLocale;

  const suffix =
    activeLang === "en" ? "En" : activeLang === "ur" ? "Ur" : "Hi";
  const activeTitle =
    (fatwa[`questionTitle${suffix}` as keyof typeof fatwa] as string) || "";
  const activeQuestion =
    (fatwa[`question${suffix}` as keyof typeof fatwa] as string) || "";
  const activeAnswer =
    (fatwa[`answer${suffix}` as keyof typeof fatwa] as string) || "";

  const isRtl = activeLang === "ur";

  return (
    <div className="space-y-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border border-[#E5E0D5] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#6C746E] me-2">
            {dict.fatwas.readLanguageTabs}:
          </span>
          {(["ur", "en", "hi"] as Locale[]).map((loc) => {
            if (!availableLangs.includes(loc)) return null;
            const label =
              loc === "ur" ? "اردو" : loc === "hi" ? "हिन्दी" : "English";
            return (
              <button
                key={loc}
                type="button"
                onClick={() => setViewLang(loc)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                  activeLang === loc
                    ? "border-[#133827] bg-[#133827] text-[#F9F7F2]"
                    : "border-[#DDD8CD] bg-[#F9F7F2] text-[#4A524D] hover:border-[#133827]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {fatwa.pdfUrl && (
            <a
              href={fatwa.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-apple-primary btn-apple-sm"
            >
              {dict.site.downloadPdf}
            </a>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-apple-secondary btn-apple-sm"
          >
            {dict.site.printDocument}
          </button>
        </div>
      </div>

      <div
        dir={isRtl ? "rtl" : "ltr"}
        lang={activeLang}
        className="border border-[#E5E0D5] bg-white p-6 sm:p-10 space-y-8"
      >
        {activeTitle && (
          <h2
            className={`text-2xl sm:text-3xl font-semibold text-[#133827] ${
              isRtl ? "font-urdu-display" : "font-display"
            }`}
          >
            {activeTitle}
          </h2>
        )}

        {activeQuestion && (
          <section className="border-s-3 border-[#8B734B] bg-[#F2EFE7] p-5 sm:p-6">
            <h3 className="text-xs uppercase tracking-[0.14em] text-[#8B734B] font-semibold mb-3">
              {dict.fatwas.questionHeading}
            </h3>
            <div
              className={`prose-editorial ${isRtl ? "font-urdu-body" : ""}`}
              dangerouslySetInnerHTML={{ __html: activeQuestion }}
            />
          </section>
        )}

        {activeAnswer && (
          <section className="pt-2">
            <h3 className="text-xs uppercase tracking-[0.14em] text-[#133827] font-semibold mb-4">
              {dict.fatwas.answerHeading}
            </h3>
            <div
              className={`prose-editorial ${isRtl ? "font-urdu-body" : ""}`}
              dangerouslySetInnerHTML={{ __html: activeAnswer }}
            />
          </section>
        )}

        {fatwa.arabicReferences && (
          <section
            dir="rtl"
            lang="ar"
            className="border border-[#DDD8CD] bg-[#F9F7F2] p-5 sm:p-6"
          >
            <h3 className="text-xs font-semibold text-[#8B734B] mb-3">
              {dict.fatwas.arabicReferencesHeading}
            </h3>
            <div
              className="prose-editorial font-urdu-body text-[#1C1F1D]"
              dangerouslySetInnerHTML={{ __html: fatwa.arabicReferences }}
            />
          </section>
        )}
      </div>
    </div>
  );
}
