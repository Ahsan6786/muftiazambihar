"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SELECTOR =
  "main#main-content h1, main#main-content h2, main#main-content h3, main#main-content p, main#main-content article, main#main-content blockquote, main#main-content figure";

export function ScrollTypeReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));
    if (elements.length === 0) return;

    const foldThreshold = window.innerHeight * 0.94;
    const pending: HTMLElement[] = [];

    elements.forEach((el, idx) => {
      if (el.closest(".no-reveal")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= foldThreshold) {
        el.setAttribute("data-type-reveal", "visible");
      } else {
        const tag = el.tagName.toLowerCase();
        const isHeadingOrLine = tag === "h1" || tag === "h2" || tag === "h3";
        el.setAttribute("data-type-mode", isHeadingOrLine ? "write" : "rise");
        el.style.setProperty(
          "--reveal-delay",
          `${Math.min((idx % 4) * 55, 165)}ms`
        );
        el.setAttribute("data-type-reveal", "pending");
        pending.push(el);
      }
    });

    if (pending.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.setAttribute("data-type-reveal", "visible");
            observer.unobserve(target);
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    pending.forEach((el) => observer.observe(el));

    // Safety fallback so nothing ever stays hidden on rapid jumps
    const safetyTimer = window.setTimeout(() => {
      pending.forEach((el) => {
        if (el.getAttribute("data-type-reveal") === "pending") {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight + 60) {
            el.setAttribute("data-type-reveal", "visible");
            observer.unobserve(el);
          }
        }
      });
    }, 1200);

    return () => {
      window.clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
