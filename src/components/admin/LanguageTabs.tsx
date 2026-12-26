"use client";

import React from "react";
import type { Locale } from "@/i18n/config";

interface LanguageTabsProps {
  active: Locale;
  onChange: (locale: Locale) => void;
}

export function LanguageTabs({ active, onChange }: LanguageTabsProps) {
  const tabs: { key: Locale; label: string }[] = [
    { key: "en", label: "English" },
    { key: "ur", label: "Urdu (اردو • RTL)" },
    { key: "hi", label: "Hindi (हिन्दी)" },
  ];

  return (
    <div className="flex flex-wrap border-b border-[#D7DBD8] gap-1">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={`px-4 py-2 text-xs font-medium border-t border-x -mb-px transition-colors ${
            active === tab.key
              ? "border-[#D7DBD8] bg-white text-[#133827] font-semibold"
              : "border-transparent bg-[#F4F5F3] text-[#4A524D] hover:text-[#1C1F1D]"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

