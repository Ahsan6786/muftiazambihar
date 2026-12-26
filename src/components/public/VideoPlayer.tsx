"use client";

import React from "react";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  title: string;
  watchLabel: string;
}

export function VideoPlayer({
  src,
  poster,
  title,
  watchLabel,
}: VideoPlayerProps) {
  if (!src) return null;

  const isDirectVideo = /\.(mp4|webm|mov)(\?|$)/i.test(src);

  if (!isDirectVideo) {
    return (
      <a
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-apple-secondary btn-apple-sm"
      >
        {watchLabel}
      </a>
    );
  }

  return (
    <div className="border border-[#EAE7E0] bg-black overflow-hidden w-full max-w-[300px] sm:max-w-[260px] mx-auto">
      <video
        src={src}
        controls
        playsInline
        preload="metadata"
        poster={poster || undefined}
        aria-label={title}
        className="block w-full aspect-[9/16] bg-black object-contain"
      >
        <source src={src} type="video/mp4" />
      </video>
    </div>
  );
}
