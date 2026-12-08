"use client";

/**
 * A one-line notice across the top of every page, typed in the DMS (Website >
 * Notice banner, owner 2026-12-08), for things like "Closed Dec 25 and 26".
 * It shows only while a notice is saved and its end date has not passed, so
 * it turns itself off. Nothing is drawn otherwise: this is not the old red
 * top bar, which the owner removed for good on 2026-12-07.
 */

import { useLanguage } from "@/context/LanguageContext";
import { liveNotice } from "@/lib/siteSettings";
import { useSiteSettings } from "@/lib/useSiteSettings";

export default function NoticeBanner() {
  const settings = useSiteSettings();
  const { locale } = useLanguage();
  const notice = liveNotice(settings?.notice);
  if (!notice) return null;
  const text = locale === "es" && notice.textEs?.trim() ? notice.textEs : notice.text;
  return (
    <div role="status" className="bg-brand-navy px-4 py-2 text-center text-sm font-semibold text-white">
      {text}
    </div>
  );
}
