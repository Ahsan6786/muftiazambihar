import { DEFAULT_LOCALE, isValidLocale, type Locale } from "./config";
import { en, type Dictionary } from "./dictionaries/en";
import { ur } from "./dictionaries/ur";
import { hi } from "./dictionaries/hi";

const dictionaries: Record<Locale, Dictionary> = { en, ur, hi };

export function getDictionary(locale: string): Dictionary {
  if (isValidLocale(locale)) {
    return dictionaries[locale];
  }
  return dictionaries[DEFAULT_LOCALE];
}

export function pickLocalized<T extends Record<string, unknown>>(
  record: T | null | undefined,
  fieldBase: string,
  locale: Locale
): string {
  if (!record) return "";
  const suffixMap: Record<Locale, string> = {
    en: "En",
    ur: "Ur",
    hi: "Hi",
  };
  const order: Locale[] = [
    locale,
    ...(locale === "en" ? (["ur", "hi"] as Locale[]) : (["en", "ur", "hi"] as Locale[])),
  ];
  for (const loc of order) {
    const key = `${fieldBase}${suffixMap[loc]}`;
    const value = record[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }
  }
  return "";
}

const META_TRANSLATIONS: Record<string, { ur: string; hi: string }> = {
  "Since 1982": { ur: "۱۹۸۲ء سے", hi: "१९८२ से" },
  Ongoing: { ur: "جاری", hi: "निरंतर" },
  "1982 – Present": { ur: "۱۹۸۲ء تا حال", hi: "१९८२ – वर्तमान" },
  "Jild No. 1": { ur: "جلد اول", hi: "जिल्द १" },
  "Urdu / Arabic": { ur: "اردو / عربی", hi: "उर्दू / अरबी" },
  Urdu: { ur: "اردو", hi: "उर्दू" },
  English: { ur: "انگریزی", hi: "अंग्रेज़ी" },
  Hindi: { ur: "ہندی", hi: "हिन्दी" },
  "Sitamarhi, Bihar": { ur: "سیتامڑھی، بہار", hi: "सीतामढ़ी, बिहार" },
};

export function localizeMetaValue(value: string, locale: Locale): string {
  if (!value || locale === "en") return value;
  const hit = META_TRANSLATIONS[value.trim()];
  if (hit) {
    return locale === "ur" ? hit.ur : hit.hi;
  }
  return value;
}

export function formatArchiveDate(
  value: Date | string | null | undefined,
  locale: Locale
): string {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  const localeCode =
    locale === "ur" ? "ur-PK" : locale === "hi" ? "hi-IN" : "en-IN";
  return new Intl.DateTimeFormat(localeCode, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}
