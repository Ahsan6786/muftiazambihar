import React from "react";
import type { Locale } from "@/i18n/config";
import { SITE_URL, buildCanonicalPath } from "@/lib/seo";

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function HomeStructuredData({
  locale,
  scholarName,
  description,
  phones,
}: {
  locale: Locale;
  scholarName: string;
  description: string;
  phones: string[];
}) {
  const scholarId = `${SITE_URL}/#scholar`;
  const websiteId = `${SITE_URL}/#website`;

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": scholarId,
        name: "Mufti Muhammad Sanaullah Khan Sanaul Quadri",
        alternateName: [
          scholarName,
          "MD Sanaullah Khan Sanaul Quadri",
          "Maulana Sanaullah Khan",
          "Mufti Sanaullah Khan",
          "Mufti-Azam-e-Bihar",
          "Misbah-e-Millat",
          "Mohakkik-e-Asar",
          "Peer-e-Tariqat",
          "Rahbar-e-Rahe-Shariyat",
        ],
        honorificPrefix: "Maulana Mufti",
        honorificSuffix: "Sanaul Quadri, Mufti-Azam-e-Bihar",
        jobTitle: "Islamic Jurist (Mufti) & Scholar",
        description,
        url: `${SITE_URL}/en/`,
        mainEntityOfPage: `${SITE_URL}${buildCanonicalPath(locale)}`,
        image: `${SITE_URL}/media/profile.webp`,
        telephone: phones.map((p) => (p.startsWith("+") ? p : `+91-${p}`)),
        alumniOf: [
          {
            "@type": "CollegeOrUniversity",
            name: "Delhi University",
          },
        ],
        award: ["Mufti-Azam-e-Bihar (2018)"],
        knowsLanguage: ["en", "ur", "hi", "ar"],
        address: {
          "@type": "PostalAddress",
          streetAddress: "Azad Chowk, Sursand Road",
          addressLocality: "Sitamarhi",
          addressRegion: "Bihar",
          addressCountry: "IN",
        },
        workLocation: {
          "@type": "Place",
          name: "Azad Chowk, Sursand Road, Sitamarhi, Bihar",
        },
        homeLocation: {
          "@type": "Place",
          name: "Marpa, Post Pipra Dadan, Via Bhutahi, Block Sonbarsa, Sitamarhi, Bihar",
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: "Mufti Muhammad Sanaullah Khan Sanaul Quadri — Official Website",
        alternateName: "Mufti-Azam-e-Bihar",
        url: `${SITE_URL}/`,
        inLanguage: ["en", "ur", "hi"],
        about: { "@id": scholarId },
        publisher: { "@id": scholarId },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/${locale}/fatwas/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLd(graph) }}
    />
  );
}

export function BreadcrumbStructuredData({
  items,
}: {
  items: Array<{ name: string; url: string }>;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }}
    />
  );
}
