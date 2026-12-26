import React from "react";
import { isValidLocale, LOCALES, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/utils";
import { ArticleViewClient } from "@/components/public/ArticleViewClient";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function ArticleDynamicViewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);

  return <ArticleViewClient locale={loc} dict={dict} />;
}
