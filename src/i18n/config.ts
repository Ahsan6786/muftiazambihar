export const LOCALES = ["en", "ur", "hi"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function getDirection(locale: Locale): "ltr" | "rtl" {
  return locale === "ur" ? "rtl" : "ltr";
}

export const LOCALE_META: Record<
  Locale,
  { code: Locale; nativeLabel: string; shortLabel: string; dir: "ltr" | "rtl" }
> = {
  en: { code: "en", nativeLabel: "English", shortLabel: "EN", dir: "ltr" },
  ur: { code: "ur", nativeLabel: "اردو", shortLabel: "اردو", dir: "rtl" },
  hi: { code: "hi", nativeLabel: "हिन्दी", shortLabel: "हिन्दी", dir: "ltr" },
};

export const PUBLIC_NAV_ITEMS = [
  { key: "home", path: "" },
  { key: "biography", path: "/biography" },
  { key: "education", path: "/education" },
  { key: "teachers", path: "/teachers" },
  { key: "services", path: "/services" },
  { key: "fatwas", path: "/fatwas" },
  { key: "books", path: "/books" },
  { key: "speeches", path: "/speeches" },
  { key: "achievements", path: "/achievements" },
  { key: "gallery", path: "/gallery" },
  { key: "contact", path: "/contact" },
] as const;

export const FATWA_CATEGORIES = [
  "aqeedah",
  "ibadat",
  "nikah-talaq",
  "muamalat",
  "mirath",
  "social-ethics",
  "general",
] as const;

export type FatwaCategory = (typeof FATWA_CATEGORIES)[number];

