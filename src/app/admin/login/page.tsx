"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useToast } from "@/components/ui/ToastProvider";
import { apiFetch, setSessionToken } from "@/lib/aws-api";

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { error?: string; token?: string };
      if (!res.ok) {
        throw new Error(data.error || "Sign in failed.");
      }
      if (data.token) {
        setSessionToken(data.token);
      }
      showToast("Signed in to Admin Panel.", "success");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Incorrect password",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#EAE7E0] bg-white p-8 space-y-6">
        <div className="border-b border-[#EAE7E0] pb-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#B59B6B] font-semibold">
            Admin Panel
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-semibold text-[#0F2F22]">
            Mufti-Azam-e-Bihar
          </h1>
          <p className="mt-1 text-xs text-[#525B56]">
            Enter password to open the Admin Panel.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[#525B56] mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#D7DBD8] bg-[#FAF9F6] px-3.5 py-2.5 text-base sm:text-sm text-[#141715] focus:border-[#0F2F22] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full border border-[#0F2F22] bg-[#0F2F22] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#091F16] disabled:opacity-50"
          >
            {submitting ? "Opening..." : "Open Admin Panel"}
          </button>
        </form>

        <div className="pt-2 border-t border-[#EAE7E0] text-center">
          <Link
            href="/en"
            className="text-xs text-[#525B56] hover:text-[#0F2F22] underline underline-offset-4"
          >
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
