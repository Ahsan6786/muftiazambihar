import React from "react";

interface EmptyArchiveStateProps {
  title: string;
  description: string;
}

export function EmptyArchiveState({
  title,
  description,
}: EmptyArchiveStateProps) {
  return (
    <div className="border border-[#E5E0D5] bg-white p-10 sm:p-14 text-center max-w-2xl mx-auto">
      <div className="mx-auto w-12 border-t-2 border-[#8B734B] mb-5" />
      <h2 className="font-display text-2xl font-semibold text-[#133827]">
        {title}
      </h2>
      <p className="mt-3 text-sm sm:text-base text-[#4A524D] leading-relaxed">
        {description}
      </p>
    </div>
  );
}
