import React from "react";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary, localizeMetaValue, pickLocalized } from "@/i18n/utils";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteProfile } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { ContactForm } from "@/components/public/ContactForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  return buildPageMetadata({
    pageKey: "contact",
    locale: loc,
    fallbackTitle: "Contact & Location — Sitamarhi, Bihar",
    fallbackDescription:
      "Official office at Azad Chowk, Sursand Road, Sitamarhi, Bihar; village Marpa; and phone numbers.",
    path: "contact",
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  const profile = await getSiteProfile();

  const officeAddress =
    pickLocalized(
      profile as unknown as Record<string, unknown>,
      "officeAddress",
      loc
    ) || localizeMetaValue("Sitamarhi, Bihar", loc);
  const villageAddress = pickLocalized(
    profile as unknown as Record<string, unknown>,
    "villageAddress",
    loc
  );
  const officeHours = pickLocalized(
    profile as unknown as Record<string, unknown>,
    "officeHours",
    loc
  );
  const phones = profile?.phones?.length
    ? profile.phones
    : ["9031887361", "9006464004"];

  return (
    <div>
      <PageHeader
        eyebrow={dict.contact.eyebrow}
        title={dict.contact.title}
        subtitle={dict.contact.subtitle}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#E5E0D5] bg-white p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xs uppercase tracking-[0.14em] text-[#8B734B] font-semibold">
                  {dict.contact.officeHeading}
                </h2>
                <p className="mt-2 text-base font-medium text-[#1C1F1D]">
                  {officeAddress}
                </p>
              </div>

              {villageAddress && (
                <div className="border-t border-[#EAE5DA] pt-5">
                  <h2 className="text-xs uppercase tracking-[0.14em] text-[#8B734B] font-semibold">
                    {dict.contact.villageHeading}
                  </h2>
                  <p className="mt-2 text-base font-medium text-[#1C1F1D]">
                    {villageAddress}
                  </p>
                </div>
              )}

              <div className="border-t border-[#EAE5DA] pt-5">
                <h2 className="text-xs uppercase tracking-[0.14em] text-[#8B734B] font-semibold">
                  {dict.contact.phoneHeading}
                </h2>
                <div
                  className="mt-2.5 flex flex-wrap gap-2 font-mono-code text-sm"
                  dir="ltr"
                >
                  {phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone}`}
                      className="rounded-full border border-[#DDD8CD] bg-[#F9F7F2] px-4 py-1.5 text-[#133827] hover:border-[#133827]"
                    >
                      {phone}
                    </a>
                  ))}
                </div>
              </div>

              {profile?.email && (
                <div className="border-t border-[#EAE5DA] pt-5">
                  <h2 className="text-xs uppercase tracking-[0.14em] text-[#8B734B] font-semibold">
                    {dict.contact.emailHeading}
                  </h2>
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-2 inline-block text-sm text-[#133827] hover:underline"
                  >
                    {profile.email}
                  </a>
                </div>
              )}

              {officeHours && (
                <div className="border-t border-[#EAE5DA] pt-5">
                  <h2 className="text-xs uppercase tracking-[0.14em] text-[#8B734B] font-semibold">
                    {dict.contact.hoursHeading}
                  </h2>
                  <p className="mt-2 text-sm text-[#4A524D]">{officeHours}</p>
                </div>
              )}
            </div>

            {profile?.mapEmbedUrl && (
              <div className="border border-[#E5E0D5] bg-white p-2 overflow-hidden">
                <iframe
                  src={profile.mapEmbedUrl}
                  title={dict.contact.title}
                  className="w-full h-64 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <ContactForm dict={dict} />
          </div>
        </div>
      </div>
    </div>
  );
}
