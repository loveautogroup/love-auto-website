/**
 * Website settings typed in the DMS (owner, 2026-12-08: the DMS "Website"
 * section). The DMS writes them to the MERCHANDISING KV key "site:v1";
 * functions/api/site-settings.ts serves the public part; this file reads it in
 * the browser, keeps a copy in localStorage so a return visit applies it
 * before the page paints (XmasSwitch), and tells the page when it changes.
 *
 * Nothing here is needed for the site to work: with no settings (DMS never
 * saved, KV down, function down) every piece falls back to what was built in.
 */

import { XMAS_END_UTC } from "@/lib/xmasDraw";

export interface SiteTheme {
  /** Only "christmas" so far (owner, 2026-12-08: no other themes yet). */
  name: "christmas";
  /** auto = on between startAt and endAt; on and off ignore the dates. */
  mode: "auto" | "on" | "off";
  /** Epoch ms, already turned from Central dates by the DMS. Null = open-ended. */
  startAt: number | null;
  endAt: number | null;
}

export interface SiteNotice {
  text: string;
  /** Spanish wording; the English line shows when it is empty. */
  textEs: string | null;
  /** Epoch ms when it stops showing (end of the chosen day, Central). */
  endAt: number;
}

export interface SiteReview {
  author: string;
  rating: number;
  text: string;
  /** ISO date the review was posted on Google. */
  date: string | null;
}

export interface SiteSettings {
  theme: SiteTheme | null;
  notice: SiteNotice | null;
  /** Reviews the owner picked, in his order. Null = the built-in list. */
  reviews: SiteReview[] | null;
}

export const SITE_SETTINGS_STORAGE_KEY = "lag-site-v1";
export const SITE_SETTINGS_EVENT = "lag:site-settings";

/** Is the Christmas theme on right now, by these settings? */
export function christmasOn(theme: SiteTheme | null | undefined, now = Date.now()): boolean {
  if (!theme || theme.name !== "christmas") return now < XMAS_END_UTC;
  if (theme.mode === "on") return true;
  if (theme.mode === "off") return false;
  return (theme.startAt == null || now >= theme.startAt) && (theme.endAt == null || now < theme.endAt);
}

/** A notice that is typed and not past its end date. */
export function liveNotice(notice: SiteNotice | null | undefined, now = Date.now()): SiteNotice | null {
  if (!notice || !notice.text?.trim()) return null;
  return now < notice.endAt ? notice : null;
}

export function readStoredSettings(): SiteSettings | null {
  try {
    const raw = window.localStorage.getItem(SITE_SETTINGS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SiteSettings) : null;
  } catch {
    return null;
  }
}

let inflight: Promise<SiteSettings | null> | null = null;

/** One fetch per page view, shared by every caller. */
export function loadSiteSettings(): Promise<SiteSettings | null> {
  if (!inflight) {
    inflight = fetch("/api/site-settings", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<SiteSettings>) : null))
      .then((s) => {
        if (s) {
          try {
            window.localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(s));
          } catch {
            /* private browsing */
          }
          window.dispatchEvent(new CustomEvent(SITE_SETTINGS_EVENT, { detail: s }));
        }
        return s;
      })
      .catch(() => null);
  }
  return inflight;
}
