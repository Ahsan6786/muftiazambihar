import React from "react";
import { notFound } from "next/navigation";
import { getDirection, isValidLocale, LOCALES, type Locale } from "@/i18n/config";
import { getDictionary, localizeMetaValue, pickLocalized } from "@/i18n/utils";
import { getSiteProfile } from "@/lib/queries";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SplashScreen } from "@/components/public/SplashScreen";
import { ScrollTypeReveal } from "@/components/public/ScrollTypeReveal";
import { LocaleDocSync } from "@/components/public/LocaleDocSync";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const typedLocale: Locale = locale;
  const dict = getDictionary(typedLocale);
  const profile = await getSiteProfile();

  const scholarName =
    pickLocalized(
      profile as unknown as Record<string, unknown>,
      "fullName",
      typedLocale
    ) || dict.site.splashName;

  const officeAddress =
    pickLocalized(
      profile as unknown as Record<string, unknown>,
      "officeAddress",
      typedLocale
    ) || localizeMetaValue("Sitamarhi, Bihar", typedLocale);

  const villageAddress = pickLocalized(
    profile as unknown as Record<string, unknown>,
    "villageAddress",
    typedLocale
  );

  const phones = profile?.phones?.length
    ? profile.phones
    : ["9031887361", "9006464004"];

  const dir = getDirection(typedLocale);

  return (
    <div
      lang={typedLocale}
      dir={dir}
      className="min-h-screen flex flex-col bg-[#0F2F22] text-[#FAF9F6] overflow-x-hidden"
    >
      <LocaleDocSync locale={typedLocale} dir={dir} />
      <SplashScreen
        title={dict.site.splashTitle}
        name={dict.site.splashName}
      />
      <ScrollTypeReveal />
      <SiteHeader locale={typedLocale} dict={dict} />
      <main id="main-content" className="flex-1 animate-editorial-in">
        {children}
      </main>
      <SiteFooter
        locale={typedLocale}
        dict={dict}
        scholarName={scholarName}
        officeAddress={officeAddress}
        villageAddress={villageAddress}
        phones={phones}
      />
    </div>
  );
}
