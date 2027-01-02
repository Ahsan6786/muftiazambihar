import type { Metadata } from "next";
import { LOCALES, type Locale } from "@/i18n/config";
import { pickLocalized } from "@/i18n/utils";
import { getSeoForPage } from "./queries";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://muftiazambihar.online"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = `${SITE_URL}/media/profile.webp`;
export const SITE_NAME = "Mufti-Azam-e-Bihar";

export interface PageSeoPreset {
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  keywords: Record<Locale, string[]>;
}

const CORE_KEYWORDS: Record<Locale, string[]> = {
  en: [
    "Mufti Muhammad Sanaullah Khan Sanaul Quadri",
    "Maulana Sanaullah Khan Bihar",
    "Mufti Sanaullah Khan Sitamarhi",
    "Mufti-Azam-e-Bihar",
    "Misbah-e-Millat",
    "Islamic Scholar Bihar",
    "Sitamarhi Fatwa Archive",
    "Fatwa Mufti Aazam Bihar",
    "Anbarul Waju",
    "Azad Chowk Sursand Road Sitamarhi",
  ],
  ur: [
    "مفتی محمد ثناء اللہ خان ثناء القادری",
    "مفتیِ اعظم بہار",
    "مولانا ثناء اللہ خان بہار",
    "سیتامڑھی بہار",
    "مصباحِ ملت",
    "فتاویٰ مفتی اعظم بہار",
    "عنبر الوضو",
  ],
  hi: [
    "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी",
    "मुफ़्ती-ए-आज़म-ए-बिहार",
    "मौलाना सनाउल्लाह ख़ान बिहार",
    "सीतामढ़ी बिहार",
    "मिस्बाह-ए-मिल्लत",
    "फ़तवा मुफ़्ती-ए-आज़म बिहार",
  ],
};

export const PAGE_SEO_PRESETS: Record<string, PageSeoPreset> = {
  home: {
    title: {
      en: "Mufti Sanaullah Khan — Mufti-Azam-e-Bihar | Official Site",
      ur: "مفتی محمد ثناء اللہ خان — مفتیِ اعظم بہار | ویب سائٹ",
      hi: "मुफ़्ती सनाउल्लाह ख़ान — मुफ़्ती-ए-आज़म-ए-बिहार",
    },
    description: {
      en: "Official archive of Maulana Mufti Muhammad Sanaullah Khan Sanaul Quadri (Mufti-Azam-e-Bihar), Sitamarhi, Bihar: Fatwas since 1982, books & biography.",
      ur: "مفتیِ اعظم بہار مفتی محمد ثناء اللہ خان ثناء القادری (سیتامڑھی، بہار) کی سرکاری ویب سائٹ، ۱۹۸۲ء سے جاری فتاویٰ، کتب اور سوانح حیات کا مستند علمی آرکائیو۔",
      hi: "सीतामढ़ी, बिहार के प्रमुख इस्लामी विद्वान मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी (मुफ़्ती-ए-आज़म-ए-बिहार) की आधिकारिक वेबसाइट, १९८२ से फ़तवे एवं पुस्तकें।",
    },
    keywords: CORE_KEYWORDS,
  },
  biography: {
    title: {
      en: "Biography | Mufti Muhammad Sanaullah Khan, Bihar",
      ur: "سوانح حیات | مفتی محمد ثناء اللہ خان، سیتامڑھی بہار",
      hi: "जीवन परिचय | मुफ़्ती मुहम्मद सनाउल्लाह ख़ान, बिहार",
    },
    description: {
      en: "Verified biography, honorific titles, and scholarly legacy of Mufti Muhammad Sanaullah Khan Sanaul Quadri (Mufti-Azam-e-Bihar) of Sitamarhi, Bihar.",
      ur: "مفتیِ اعظم بہار مفتی محمد ثناء اللہ خان ثناء القادری کی مستند سوانح حیات، القابات اور سیتامڑھی، بہار میں دینی و علمی خدمات کا جامع تعارف و تفصیل۔",
      hi: "सीतामढ़ी, बिहार के मुफ़्ती-ए-आज़म-ए-बिहार मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी का प्रमाणित जीवन परिचय, उपाधियाँ एवं विद्वत्तापूर्ण विरासत।",
    },
    keywords: CORE_KEYWORDS,
  },
  education: {
    title: {
      en: "Education & Islamic Studies | Mufti Sanaullah Khan",
      ur: "تعلیم و اسنادِ فضیلت | مفتی محمد ثناء اللہ خان، بہار",
      hi: "शिक्षा व इस्लामी अध्ययन | मुफ़्ती सनाउल्लाह ख़ान",
    },
    description: {
      en: "Academic qualifications of Mufti Muhammad Sanaullah Khan: B.A. (History) from Delhi University, Aalim, and Mufti Islamic jurisprudence credentials.",
      ur: "مفتی محمد ثناء اللہ خان ثناء القادری کی علمی و دینی اسناد: دہلی یونیورسٹی سے بی اے (ہسٹری)، عالم اور مفتی کی تکمیل اور فقہی تربیت کی تفصیل۔",
      hi: "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी की शैक्षणिक योग्यताएँ: दिल्ली विश्वविद्यालय से बी.ए. (इतिहास), आलिम और मुफ़्ती की उपाधियों का विवरण।",
    },
    keywords: CORE_KEYWORDS,
  },
  teachers: {
    title: {
      en: "Teachers & Institutions | Mufti Sanaullah Khan",
      ur: "اساتذہ و علمی ادارے | مفتی محمد ثناء اللہ خان، بہار",
      hi: "शिक्षक एवं संस्थान | मुफ़्ती सनाउल्लाह ख़ान, बिहार",
    },
    description: {
      en: "Respected teachers of Mufti Muhammad Sanaullah Khan Sanaul Quadri in Pupri, Marpa, and Sitamarhi, Bihar, who shaped his Islamic scholarly training.",
      ur: "پپری، مرپا اور سیتامڑھی بہار میں مفتی محمد ثناء اللہ خان ثناء القادری کے معزز اساتذہ کرام کا تذکرہ جن سے آپ نے علمی و دینی فیض حاصل فرمایا۔",
      hi: "पुपरी, मरपा और सीतामढ़ी, बिहार में मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी के सम्मानित उस्ताद एवं शिक्षकगण जिनसे उन्होंने इल्म हासिल किया।",
    },
    keywords: CORE_KEYWORDS,
  },
  services: {
    title: {
      en: "Religious & Fatwa Services | Mufti-Azam-e-Bihar",
      ur: "دینی و شرعی خدمات | مفتیِ اعظم بہار، سیتامڑھی",
      hi: "धार्मिक व फ़तवा सेवाएँ | मुफ़्ती-ए-आज़म-ए-बिहार",
    },
    description: {
      en: "Religious guidance, spiritual mentorship, and Fatwa services rendered since 1982 by Mufti Muhammad Sanaullah Khan Sanaul Quadri in Sitamarhi, Bihar.",
      ur: "۱۹۸۲ء سے سیتامڑھی، بہار میں مفتی محمد ثناء اللہ خان ثناء القادری کی جانب سے انجام دی جانے والی فتاویٰ نویسی، دینی رہنمائی اور اصلاحی خدمات۔",
      hi: "१९८२ से सीतामढ़ी, बिहार में मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी द्वारा प्रदान की जा रही फ़तवा, धार्मिक एवं आध्यात्मिक मार्गदर्शन सेवाएँ।",
    },
    keywords: CORE_KEYWORDS,
  },
  fatwas: {
    title: {
      en: "Fatwa Collection | Mufti Sanaullah Khan, Bihar",
      ur: "فتاویٰ کا مستند ذخیرہ | مفتیِ اعظم بہار، سیتامڑھی",
      hi: "फ़तवा संग्रह | मुफ़्ती सनाउल्लाह ख़ान, बिहार",
    },
    description: {
      en: "Searchable archive of verified Fatwas and Islamic legal verdicts issued since 1982 by Mufti Muhammad Sanaullah Khan Sanaul Quadri, Mufti-Azam-e-Bihar.",
      ur: "مفتیِ اعظم بہار مفتی محمد ثناء اللہ خان ثناء القادری کے ۱۹۸۲ء سے جاری مستند شرعی فتاویٰ اور فقہی احکامات کا قابلِ تلاش ڈیجیٹل آرکائیو۔",
      hi: "मुफ़्ती-ए-आज़म-ए-बिहार मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी द्वारा १९८२ से जारी प्रमाणित फ़तवों और शरई फैसलों का डिजिटल संग्रह।",
    },
    keywords: CORE_KEYWORDS,
  },
  books: {
    title: {
      en: "Books & Publications | Mufti Sanaullah Khan, Bihar",
      ur: "تصانیف اور کتب | مفتی محمد ثناء اللہ خان، بہار",
      hi: "पुस्तकें एवं प्रकाशन | मुफ़्ती सनाउल्लाह ख़ान, बिहार",
    },
    description: {
      en: "Published Islamic books by Mufti Muhammad Sanaullah Khan Sanaul Quadri, including Fatwa Mufti Aazam Bihar (Vol. 1) and Anbarul Waju, Sitamarhi.",
      ur: "مفتی محمد ثناء اللہ خان ثناء القادری کی مطبوعہ تصانیف بشمول فتاویٰ مفتی اعظم بہار (جلد اول) اور عنبر الوضو اور دینی و علمی کتب کا تعارف۔",
      hi: "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी की प्रकाशित पुस्तकें, जिनमें फ़तवा मुफ़्ती-ए-आज़म बिहार (जिल्द १) और अंबरुल वज़ू प्रमुख हैं।",
    },
    keywords: CORE_KEYWORDS,
  },
  articles: {
    title: {
      en: "Scholarly Articles | Mufti Sanaullah Khan, Bihar",
      ur: "علمی و فقہی مضامین | مفتی محمد ثناء اللہ خان، بہار",
      hi: "विद्वत्तापूर्ण लेख | मुफ़्ती सनाउल्लाह ख़ान, बिहार",
    },
    description: {
      en: "Scholarly essays, juristic articles, and community notes published by Mufti Muhammad Sanaullah Khan Sanaul Quadri, renowned Maulana of Sitamarhi, Bihar.",
      ur: "سیتامڑھی، بہار کے ممتاز عالمِ دین مفتی محمد ثناء اللہ خان ثناء القادری کے تحریر کردہ فقہی و دینی مضامین، علمی مقالات اور اصلاحی تحریریں۔",
      hi: "सीतामढ़ी, बिहार के प्रख्यात इस्लामी विद्वान मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी द्वारा लिखित विद्वत्तापूर्ण लेख और धार्मिक निबंध।",
    },
    keywords: CORE_KEYWORDS,
  },
  speeches: {
    title: {
      en: "Speeches & Lectures | Mufti-Azam-e-Bihar Archive",
      ur: "خطابات و بیانات | مفتیِ اعظم بہار، سیتامڑھی",
      hi: "भाषण एवं व्याख्यान | मुफ़्ती-ए-आज़म-ए-बिहार",
    },
    description: {
      en: "Recorded speeches and lectures of Maulana Mufti Muhammad Sanaullah Khan Sanaul Quadri, Mufti-Azam-e-Bihar, preserved from Sitamarhi, Bihar.",
      ur: "مفتیِ اعظم بہار حضرت مولانا مفتی محمد ثناء اللہ خان ثناء القادری کے محفوظ آڈیو و ویڈیو خطابات، دینی بیانات اور علمی مجالس کی ریکارڈنگز۔",
      hi: "मुफ़्ती-ए-आज़म-ए-बिहार मौलाना मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी के सीतामढ़ी, बिहार से संरक्षित ऑडियो और वीडियो व्याख्यान।",
    },
    keywords: CORE_KEYWORDS,
  },
  achievements: {
    title: {
      en: "Achievements & Title | Mufti-Azam-e-Bihar 2018",
      ur: "اعزازات اور خدمات | مفتیِ اعظم بہار، سیتامڑھی",
      hi: "उपलब्धियाँ व सम्मान | मुफ़्ती-ए-आज़म-ए-बिहार २०१८",
    },
    description: {
      en: "Verified milestones of Mufti Muhammad Sanaullah Khan Sanaul Quadri: serving Fatwa duties since 1982 and awarded Mufti-Azam-e-Bihar in 2018.",
      ur: "مفتی محمد ثناء اللہ خان ثناء القادری کی مستند خدمات: ۱۹۸۲ء سے فتاویٰ کی خدمت اور ۲۰۱۸ء میں مفتیِ اعظم بہار کے عظیم اعزاز سے نوازا جانا۔",
      hi: "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी की प्रमाणित उपलब्धियाँ: १९८२ से फ़तवा सेवाएँ और २०१८ में मुफ़्ती-ए-आज़म-ए-बिहार का सम्मान।",
    },
    keywords: CORE_KEYWORDS,
  },
  gallery: {
    title: {
      en: "Historical Gallery | Mufti-Azam-e-Bihar Archive",
      ur: "تاریخی تصویری گیلری | مفتیِ اعظم بہار، سیتامڑھی",
      hi: "ऐतिहासिक छायाचित्र दीर्घा | मुफ़्ती-ए-आज़म-ए-बिहार",
    },
    description: {
      en: "Verified historical photographs, award ceremony moments, and scanned archival documents of Mufti Muhammad Sanaullah Khan Sanaul Quadri in Bihar.",
      ur: "مفتیِ اعظم بہار مفتی محمد ثناء اللہ خان ثناء القادری کی تاریخی تصاویر، اعزازی تقریب کے لمحات اور محفوظ دستاویزات کی نایاب تصویری گیلری۔",
      hi: "मुफ़्ती-ए-आज़म-ए-बिहार मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी की ऐतिहासिक तस्वीरें, सम्मान समारोह एवं प्रमाणित अभिलेखीय दस्तावेज़।",
    },
    keywords: CORE_KEYWORDS,
  },
  contact: {
    title: {
      en: "Contact & Office | Sitamarhi, Bihar — Mufti Sahab",
      ur: "رابطہ اور پتہ | آزاد چوک سیتامڑھی، بہار — مفتی صاحب",
      hi: "संपर्क व कार्यालय | सीतामढ़ी, बिहार — मुफ़्ती साहब",
    },
    description: {
      en: "Official office at Azad Chowk, Sursand Road, Sitamarhi, Bihar; Marpa village (Sonbarsa); and verified phone numbers for Mufti Sanaullah Khan.",
      ur: "آزاد چوک، سرسنڈ روڈ، سیتامڑھی، بہار میں مرکزی دفتر، گاؤں مرپا (سونبرسا) کا مکمل پتہ اور مفتی محمد ثناء اللہ خان صاحب کے رابطہ نمبرز۔",
      hi: "आज़ाद चौक, सुरसंड रोड, सीतामढ़ी (बिहार) स्थित कार्यालय, ग्राम मरपा (सोनबरसा) का पता और मुफ़्ती सनाउल्लाह ख़ान के संपर्क नंबर।",
    },
    keywords: CORE_KEYWORDS,
  },
};

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function truncateWordSafe(text: string, maxLen: number): string {
  const clean = normalizeWhitespace(text);
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const base = lastSpace >= Math.floor(maxLen * 0.6) ? slice.slice(0, lastSpace) : slice;
  return `${base.replace(/[,.;:—–|\-/\s]+$/, "")}…`;
}

/**
 * Keeps every rendered <title> strictly within 30..60 characters.
 */
export function fitMetaTitle(
  raw: string,
  locale: Locale,
  fallbackTitle?: string
): string {
  const brandPad: Record<Locale, string> = {
    en: "Mufti-Azam-e-Bihar",
    ur: "مفتیِ اعظم بہار",
    hi: "मुफ़्ती-ए-आज़म बिहार",
  };
  let text = normalizeWhitespace(raw || fallbackTitle || brandPad[locale]);
  if (text.length < 30) {
    const candidate = `${text} | ${brandPad[locale]}`;
    text =
      candidate.length >= 30
        ? candidate
        : locale === "en"
          ? `${text} — Mufti Sanaullah Khan, Bihar`
          : locale === "ur"
            ? `${text} — مفتی ثناء اللہ خان، بہار`
            : `${text} — मुफ़्ती सनाउल्लाह ख़ान`;
  }
  if (text.length > 60) {
    text = truncateWordSafe(text, 60);
  }
  if (text.length < 30 && fallbackTitle) {
    return truncateWordSafe(fallbackTitle, 60);
  }
  return text;
}

/**
 * Keeps every rendered <meta name="description"> strictly within 120..160 characters.
 */
export function fitMetaDescription(
  raw: string,
  locale: Locale,
  fallbackDescription?: string
): string {
  const suffixPad: Record<Locale, string> = {
    en: " — Official scholarly archive of Mufti Muhammad Sanaullah Khan Sanaul Quadri, Mufti-Azam-e-Bihar, Sitamarhi, Bihar.",
    ur: " — مفتیِ اعظم بہار حضرت مفتی محمد ثناء اللہ خان ثناء القادری (سیتامڑھی، بہار) کا مستند علمی و دینی آرکائیو۔",
    hi: " — सीतामढ़ी, बिहार के प्रमुख इस्लामी विद्वान मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी का आधिकारिक संग्रह।",
  };

  let text = normalizeWhitespace(raw || fallbackDescription || "");
  if (text.length < 120 && fallbackDescription) {
    const fb = normalizeWhitespace(fallbackDescription);
    if (fb.length >= 120 && fb.length <= 160 && !text) {
      text = fb;
    } else if (fb.length >= 120 && text.length < 45) {
      text = fb;
    }
  }
  if (text.length < 120) {
    text = `${text.replace(/[.।۔\s]+$/, "")}${suffixPad[locale]}`;
  }
  if (text.length < 120 && fallbackDescription) {
    const combined = `${text.replace(/[.।۔\s]+$/, "")}. ${normalizeWhitespace(fallbackDescription)}`;
    text = combined;
  }
  if (text.length > 160) {
    text = truncateWordSafe(text, 160);
  }
  return text;
}

export function buildCanonicalPath(locale: Locale, path?: string): string {
  const clean = path ? path.replace(/^\/+|\/+$/g, "") : "";
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

export function buildLanguageAlternates(path?: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = `${SITE_URL}${buildCanonicalPath(loc, path)}`;
  }
  languages["x-default"] = `${SITE_URL}${buildCanonicalPath("en", path)}`;
  return languages;
}

function resolveOgLocale(locale: Locale): string {
  if (locale === "ur") return "ur_IN";
  if (locale === "hi") return "hi_IN";
  return "en_IN";
}

function resolveOgImageUrl(imageUrl?: string | null): string {
  if (!imageUrl) return DEFAULT_OG_IMAGE;
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  return `${SITE_URL}${imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`}`;
}

export async function buildPageMetadata(params: {
  pageKey: string;
  locale: Locale;
  fallbackTitle: string;
  fallbackDescription: string;
  path?: string;
}): Promise<Metadata> {
  const seo = await getSeoForPage(params.pageKey);
  const preset = PAGE_SEO_PRESETS[params.pageKey];

  const dbTitle = seo
    ? pickLocalized(seo as unknown as Record<string, unknown>, "metaTitle", params.locale)
    : "";
  const dbDesc = seo
    ? pickLocalized(seo as unknown as Record<string, unknown>, "metaDescription", params.locale)
    : "";

  const presetTitle = preset?.title[params.locale] || params.fallbackTitle;
  const presetDesc = preset?.description[params.locale] || params.fallbackDescription;

  // Prefer explicit DB value when within or close to target bounds, else preset, always enforced to 30..60 / 120..160.
  const rawTitle = dbTitle && dbTitle.length <= 60 ? dbTitle : presetTitle;
  const rawDesc = dbDesc && dbDesc.length >= 120 ? dbDesc : presetDesc;

  const title = fitMetaTitle(rawTitle, params.locale, presetTitle);
  const description = fitMetaDescription(rawDesc, params.locale, presetDesc);
  const canonicalPath = buildCanonicalPath(params.locale, params.path);
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const ogImageUrl = resolveOgImageUrl(seo?.ogImageUrl);
  const keywords = preset?.keywords[params.locale] || CORE_KEYWORDS[params.locale];

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      absolute: title,
    },
    description,
    keywords,
    authors: [{ name: "Mufti Muhammad Sanaullah Khan Sanaul Quadri" }],
    creator: "Mufti Muhammad Sanaullah Khan Sanaul Quadri",
    publisher: "Mufti-Azam-e-Bihar Official Archive",
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(params.path),
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: resolveOgLocale(params.locale),
      alternateLocale: LOCALES.filter((l) => l !== params.locale).map(resolveOgLocale),
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
    robots: seo?.noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}

export function buildEntityMetadata(params: {
  locale: Locale;
  rawTitle: string;
  rawDescription: string;
  path: string;
  imageUrl?: string | null;
  noIndex?: boolean;
  type?: "article" | "website";
  publishedTime?: string | null;
}): Metadata {
  const title = fitMetaTitle(params.rawTitle, params.locale);
  const description = fitMetaDescription(params.rawDescription, params.locale);
  const canonicalUrl = `${SITE_URL}${buildCanonicalPath(params.locale, params.path)}`;
  const ogImageUrl = resolveOgImageUrl(params.imageUrl);

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      absolute: title,
    },
    description,
    keywords: CORE_KEYWORDS[params.locale],
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(params.path),
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: resolveOgLocale(params.locale),
      type: params.type === "article" ? "article" : "website",
      ...(params.type === "article" && params.publishedTime
        ? { publishedTime: params.publishedTime }
        : {}),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
    robots: params.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}
