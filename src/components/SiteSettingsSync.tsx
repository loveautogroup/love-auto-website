"use client";

/**
 * Applies the DMS website settings once they arrive (owner, 2026-12-08):
 * turns the Christmas theme on or off when the fresh setting differs from what
 * XmasSwitch decided before paint. A `?xmas=` preview in the address always
 * wins. Renders nothing.
 */

import { useEffect } from "react";
import { useSiteSettings } from "@/lib/useSiteSettings";
import { christmasOn } from "@/lib/siteSettings";
import { XMAS_EVENT } from "@/lib/xmasDraw";

export default function SiteSettingsSync() {
  const settings = useSiteSettings();
  useEffect(() => {
    if (!settings) return;
    const q = window.location.search;
    if (q.includes("xmas=on") || q.includes("xmas=off")) return;
    const want = christmasOn(settings.theme);
    const html = document.documentElement;
    if (html.classList.contains("xmas") === want) return;
    html.classList.toggle("xmas", want);
    window.dispatchEvent(new Event(XMAS_EVENT));
  }, [settings]);
  return null;
}
