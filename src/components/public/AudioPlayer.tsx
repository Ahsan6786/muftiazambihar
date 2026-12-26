"use client";

import React from "react";

interface AudioPlayerProps {
  src: string;
  title: string;
}

export function AudioPlayer({ src, title }: AudioPlayerProps) {
  if (!src) return null;
  return (
    <div className="border border-[#DDD8CD] bg-[#F2EFE7] p-4">
      <p className="text-xs font-medium text-[#4A524D] mb-2">{title}</p>
      <audio controls preload="metadata" className="w-full" src={src}>
        Your browser does not support audio playback.
      </audio>
    </div>
  );
}

