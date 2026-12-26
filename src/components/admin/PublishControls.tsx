"use client";

import React from "react";

interface PublishControlsProps {
  status: "draft" | "published";
  featured: boolean;
  publishedAt: string;
  onStatusChange: (status: "draft" | "published") => void;
  onFeaturedChange: (featured: boolean) => void;
  onPublishedAtChange: (date: string) => void;
}

export function PublishControls({
  status,
  featured,
  publishedAt,
  onStatusChange,
  onFeaturedChange,
  onPublishedAtChange,
}: PublishControlsProps) {
  return (
    <div className="border border-[#D7DBD8] bg-[#F9F7F2] p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
      <div>
        <label className="block text-xs font-medium text-[#4A524D] mb-1">
          Publication Status
        </label>
        <select
          value={status}
          onChange={(e) =>
            onStatusChange(e.target.value as "draft" | "published")
          }
          className="w-full border border-[#D7DBD8] bg-white px-3 py-2 text-xs text-[#1C1F1D] focus:border-[#133827] focus:outline-none"
        >
          <option value="draft">Draft (Hidden from public)</option>
          <option value="published">Published (Live on site)</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#4A524D] mb-1">
          Publication Date
        </label>
        <input
          type="date"
          value={publishedAt ? publishedAt.slice(0, 10) : ""}
          onChange={(e) => onPublishedAtChange(e.target.value)}
          className="w-full border border-[#D7DBD8] bg-white px-3 py-2 text-xs text-[#1C1F1D] focus:border-[#133827] focus:outline-none"
        />
      </div>

      <label className="flex items-center gap-2.5 pt-4 sm:pt-5 cursor-pointer text-xs font-medium text-[#1C1F1D]">
        <input
          type="checkbox"
          checked={featured}
          onChange={(e) => onFeaturedChange(e.target.checked)}
          className="h-4 w-4 accent-[#133827]"
        />
        Featured Content
      </label>
    </div>
  );
}

