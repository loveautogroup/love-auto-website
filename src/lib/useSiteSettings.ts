"use client";

import { useEffect, useState } from "react";
import {
  SITE_SETTINGS_EVENT,
  loadSiteSettings,
  readStoredSettings,
  type SiteSettings,
} from "@/lib/siteSettings";

/**
 * The DMS website settings for a component: null on the server and the first
 * render (so the static HTML never differs), then the stored copy, then the
 * fresh one. See src/lib/siteSettings.ts.
 */
export function useSiteSettings(): SiteSettings | null {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  useEffect(() => {
    const stored = readStoredSettings();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the browser's stored copy is the effect's job
    if (stored) setSettings(stored);
    const onChange = (e: Event) => setSettings((e as CustomEvent<SiteSettings>).detail);
    window.addEventListener(SITE_SETTINGS_EVENT, onChange);
    void loadSiteSettings().then((s) => {
      if (s) setSettings(s);
    });
    return () => window.removeEventListener(SITE_SETTINGS_EVENT, onChange);
  }, []);
  return settings;
}
