"use client";

import React, { useState } from "react";
import { Upload, FolderOpen, X, FileText, Music } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface MediaAssetItem {
  id: number;
  originalName: string;
  mimeType: string;
  url: string;
  category: string;
}

interface FileUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  category?: string;
  accept?: string;
  placeholder?: string;
}

export function FileUploadField({
  label,
  value,
  onChange,
  category = "general",
  accept = "image/*,application/pdf,audio/*",
  placeholder = "Upload file or paste URL...",
}: FileUploadFieldProps) {
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [loadingAssets, setLoadingAssets] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("category", category);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as {
        asset?: MediaAssetItem;
        error?: string;
      };
      if (!res.ok || !data.asset) {
        throw new Error(data.error || "Upload failed");
      }
      onChange(data.asset.url);
      showToast("File uploaded successfully.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Upload failed",
        "error"
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const openLibrary = async () => {
    setPickerOpen(true);
    setLoadingAssets(true);
    try {
      const res = await fetch("/api/admin/media");
      const data = (await res.json()) as { items?: MediaAssetItem[] };
      setAssets(data.items ?? []);
    } catch {
      showToast("Could not load Media Library.", "error");
    } finally {
      setLoadingAssets(false);
    }
  };

  const isImage =
    value &&
    /\.(jpg|jpeg|png|webp|avif|gif)(\?|$)/i.test(value);
  const isAudio = value && /\.(mp3|m4a|wav|ogg)(\?|$)/i.test(value);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#4A524D]">
        {label}
      </label>

      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-[200px] border border-[#D7DBD8] bg-[#F9F7F2] px-3 py-2 text-xs text-[#1C1F1D] focus:border-[#133827] focus:outline-none"
        />

        <label className="cursor-pointer inline-flex items-center gap-1.5 border border-[#133827] bg-[#133827] px-3 py-2 text-xs font-medium text-white hover:bg-[#0D281B]">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? "Uploading..." : "Upload"}</span>
          <input
            type="file"
            accept={accept}
            disabled={uploading}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={openLibrary}
          className="inline-flex items-center gap-1.5 border border-[#D7DBD8] bg-white px-3 py-2 text-xs font-medium text-[#1C1F1D] hover:bg-[#F2EFE7]"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          Library
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center border border-[#D7DBD8] bg-white px-2.5 py-2 text-xs text-[#8C2D2D] hover:bg-[#F9ECEC]"
            title="Clear"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {value && (
        <div className="border border-[#E8E4DA] bg-[#F9F7F2] p-2.5 flex items-center gap-3">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Preview"
              className="h-14 w-14 object-cover border border-[#DDD8CD]"
            />
          ) : isAudio ? (
            <Music className="w-6 h-6 text-[#133827] shrink-0" />
          ) : (
            <FileText className="w-6 h-6 text-[#133827] shrink-0" />
          )}
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#133827] underline truncate"
          >
            {value}
          </a>
        </div>
      )}

      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl border border-[#D7DBD8] bg-white p-5 space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-3">
              <h3 className="font-semibold text-sm text-[#133827]">
                Select from Media Library
              </h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-1 text-[#4A524D] hover:text-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1">
              {loadingAssets ? (
                <p className="text-xs text-[#6C746E] py-8 text-center">
                  Loading uploaded assets...
                </p>
              ) : assets.length === 0 ? (
                <p className="text-xs text-[#6C746E] py-8 text-center">
                  No uploaded files in the library yet. Use Upload above to add one.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {assets.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        onChange(a.url);
                        setPickerOpen(false);
                      }}
                      className="border border-[#D7DBD8] p-2 text-start hover:border-[#133827] bg-[#F9F7F2]"
                    >
                      {a.mimeType.startsWith("image/") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={a.url}
                          alt={a.originalName}
                          className="h-24 w-full object-cover mb-2 border border-[#E8E4DA]"
                        />
                      ) : (
                        <div className="h-24 w-full flex items-center justify-center bg-white border border-[#E8E4DA] mb-2 text-xs text-[#4A524D]">
                          {a.mimeType}
                        </div>
                      )}
                      <p className="text-xs font-medium text-[#1C1F1D] truncate">
                        {a.originalName}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

