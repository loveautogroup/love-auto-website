/**
 * Public GET /api/site-settings
 *
 * The website settings the owner types in the DMS (Website section, owner
 * 2026-12-08): the seasonal theme switch and dates, the notice banner and the
 * reviews picked for the homepage. The DMS writes them to the MERCHANDISING
 * KV key "site:v1" (love-auto-dms src/lib/site-settings.ts); this serves the
 * public part so a change shows on the site with no rebuild.
 *
 * Read by src/lib/siteSettings.ts in the browser. Anything missing or wrong
 * becomes null, and the site falls back to what was built in, so this
 * endpoint can never be the reason a page looks broken.
 */

import { toPublicSiteSettings } from "../_lib/site-settings";

interface Env {
  MERCHANDISING: KVNamespace;
}

const KEY = "site:v1";

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  let raw: unknown = null;
  try {
    raw = await env.MERCHANDISING.get(KEY, { type: "json" });
  } catch {
    raw = null;
  }
  return new Response(JSON.stringify(toPublicSiteSettings(raw)), {
    headers: {
      "Content-Type": "application/json",
      // A minute at the edge: a DMS change shows within about a minute, and a
      // busy page does not read KV on every view.
      "Cache-Control": "public, max-age=60",
      "Access-Control-Allow-Origin": "*",
    },
  });
};
