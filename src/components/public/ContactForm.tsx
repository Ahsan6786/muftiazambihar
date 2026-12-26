"use client";

import React, { useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { useToast } from "@/components/ui/ToastProvider";

interface ContactFormProps {
  dict: Dictionary;
}

export function ContactForm({ dict }: ContactFormProps) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, subject, message }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || dict.contact.errorMessage);
      }
      showToast(dict.contact.successMessage, "success");
      setName("");
      setPhone("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : dict.contact.errorMessage,
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full border border-[#DDD8CD] bg-[#F9F7F2] px-4 py-2.5 text-base sm:text-sm text-[#1C1F1D] focus:border-[#133827] focus:outline-none";

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#E5E0D5] bg-white p-6 sm:p-8 space-y-5"
    >
      <h2 className="font-display text-2xl font-semibold text-[#133827]">
        {dict.contact.formHeading}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#4A524D] mb-1.5">
            {dict.contact.nameLabel} *
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#4A524D] mb-1.5">
            {dict.contact.phoneLabel}
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#4A524D] mb-1.5">
            {dict.contact.emailLabel}
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#4A524D] mb-1.5">
            {dict.contact.subjectLabel} *
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#4A524D] mb-1.5">
          {dict.contact.messageLabel} *
        </label>
        <textarea
          required
          minLength={5}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn-apple-primary disabled:opacity-50"
      >
        {submitting ? dict.contact.submittingButton : dict.contact.submitButton}
      </button>
    </form>
  );
}
