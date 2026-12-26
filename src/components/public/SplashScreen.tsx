"use client";

import React, { useEffect, useState } from "react";

interface SplashScreenProps {
  title: string;
  name: string;
}

export function SplashScreen({ title, name }: SplashScreenProps) {
  const [phase, setPhase] = useState<"visible" | "fading" | "gone">("visible");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("mab_splash_seen") === "1") {
      const immediate = setTimeout(() => setPhase("gone"), 0);
      return () => clearTimeout(immediate);
    }

    const fadeTimer = setTimeout(() => {
      setPhase("fading");
      sessionStorage.setItem("mab_splash_seen", "1");
    }, 1500);

    const removeTimer = setTimeout(() => {
      setPhase("gone");
    }, 2000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (phase === "gone") return null;

  const dismissNow = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("mab_splash_seen", "1");
    }
    setPhase("fading");
    setTimeout(() => setPhase("gone"), 350);
  };

  return (
    <div
      onClick={dismissNow}
      role="status"
      aria-label={name}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#0D231A] text-[#FAF9F6] px-6 cursor-pointer transition-opacity duration-500 ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="max-w-2xl text-center space-y-5">
        <p className="text-xs sm:text-sm uppercase tracking-[0.26em] text-[#B59B6B] font-medium">
          {title}
        </p>
        <div className="mx-auto w-14 h-px bg-[#B59B6B]" />
        <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-semibold text-[#FAF9F6] leading-snug">
          {name}
        </h2>
      </div>
    </div>
  );
}
