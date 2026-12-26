import React from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function PageHeader({ eyebrow, title, subtitle }: PageHeaderProps) {
  return (
    <section className="border-b border-[#1D4B38] bg-[#0F2F22]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-12">
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#D6BF8C] font-semibold">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#FAF9F6] max-w-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2.5 text-sm sm:text-base text-[#D2DDD7] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
