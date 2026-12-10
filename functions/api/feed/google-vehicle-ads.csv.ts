/**
 * Public GET /api/feed/google-vehicle-ads.csv
 *
 * Dedicated Google Merchant Center VEHICLE ADS primary feed.
 * Spec: support.google.com/merchants/answer/11192663 ("How to create a
 * primary feed") + per-attribute pages under topic 15174112.
 *
 * Intentionally SEPARATE from google-vehicles.csv (which serves the
 * legacy Shopping-parser product source + organic Vehicle Listings
 * consumers). Register THIS URL in Merchant Center as the vehicle ads
 * data source. Spec differences honored here vs the legacy feed:
 *   - condition is Title Case ("Used" / "New")
 *   - availability IS required and always "in_stock". (This originally
 *     read "NO availability column" per a reading of answer 11192663;
 *     Merchant Center then rejected every row with "Missing value
 *     [availability]", fixed in 89469d6 on 2026-06-10. The feed is
 *     pre-filtered to Available-status vehicles, so in_stock is always
 *     truthful — do not re-derive it per row.)
 *   - additional_image_link capped at 10 (vehicle ads maximum)
 *   - in-store fulfillment expressed via the top-level store_code
 *     attribute, which is equivalent to vehicle_fulfillment(option)=
 *     in_store per answer 14154094 ("You do not need to provide both")
 *   - vehicle offers only, one offer per VIN
 *
 * ELIGIBILITY (answer 11544533): vehicle ads require a CLEAN TITLE.
 * Branded / rebuilt / salvage titles are excluded DATA-DRIVEN via the
 * merch overlay carfaxSnapshot.titleStatus (seeded at intake or from the
 * DMS). Excluded vehicles may still appear in other feeds and channels.
 */

import {
  fetchInventory,
  csvCell,
  feedCorsHeaders,
  feedUnavailable,
  FEED_CACHE_HEADER,
  DEALER,
  type FeedVehicle,
} from "../../_lib/feed";
import { rewritePhotoHost } from "../../../shared/photoHost";

interface Env {
  MERCHANDISING: KVNamespace;
}

const CONFIG_KEY = "config:v1";

interface MerchOverlay {
  googleFeed?: boolean;
  carfaxSnapshot?: { titleStatus?: string };
}
interface MerchConfig {
  overlays?: Record<string, MerchOverlay>;
}

// Vehicle ads supports up to 10 additional images per offer.
const MAX_ADDITIONAL_IMAGES = 10;

// ── Per-vehicle opt-in (Jun 6 2026, Jeremiah) ────────────────────────
// Vehicles enter this feed ONLY when their merchandising overlay (KV
// config:v1, written from DMS /dashboard/google) has googleFeed: true.
// Explicit opt-in keeps paid-ads exposure a per-vehicle DMS decision —
// the Porsche-only pilot is simply "Porsche on, everything else off".
// FAIL-CLOSED: if the KV read fails, the feed emits ZERO vehicles
// rather than accidentally exposing the whole lot to ad spend.
async function googleEnabledVins(env: Env): Promise<Set<string>> {
  const cfg = await env.MERCHANDISING.get<MerchConfig>(CONFIG_KEY, {
    type: "json",
  });
  const overlays = cfg?.overlays ?? {};
  const enabled = new Set<string>();
  for (const [vin, o] of Object.entries(overlays)) {
    if (!o || o.googleFeed !== true) continue;
    // Clean-title rule (answer 11544533), data-driven: a titleStatus
    // recorded at intake that is anything other than "clean" makes the
    // vehicle ineligible for vehicle ads even if its post switch is on.
    // (Hardcoded EXCLUDED_VINS retired Jun 6 2026 — the IS 300's rebuilt
    // title now lives in its overlay, seeded via the DMS.)
    const title = o.carfaxSnapshot?.titleStatus;
    if (title && title !== "clean") continue;
    enabled.add(vin);
  }
  return enabled;
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  // BOTH reads sit in the try. The KV overlay is what decides eligibility, so
  // a KV failure means we could not determine WHAT belongs in the feed -- that
  // is a read failure, not an empty catalog. Answering 503 also preserves the
  // original fail-closed intent: a 503 publishes zero vehicles exactly like the
  // old empty 200 did, so no accidental ad-spend exposure. It just says so
  // honestly instead of asserting the lot is empty.
  let enabled: Set<string>;
  let inventory: FeedVehicle[];
  try {
    enabled = await googleEnabledVins(env);
    inventory = await fetchInventory();
  } catch (err) {
    return feedUnavailable("/api/feed/google-vehicle-ads.csv", err);
  }

  // Both reads succeeded, so every exclusion below is real data about real
  // vehicles and an empty RESULT is a truthful 200. A lot where nothing is
  // opted into Google Ads, or where every opted-in car went sale-pending, is a
  // correct empty feed and must NOT 503.
  //
  // Policy (Google onboarding guide + answer 11190670): vehicles in the feed
  // must be listed as AVAILABLE on the landing page -- "sold, out of stock,
  // reserved, unavailable, or incoming unit" availability is not permitted.
  // Our VDP shows a "Sale Pending" badge for DEAL_PENDING vehicles, so those
  // are excluded here until they return to Available.
  const eligible = inventory.filter(
    (v) => enabled.has(v.vin) && (v.status === "Available" || v.status == null)
  );
  const csv = renderVehicleAdsCsv(eligible);

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'inline; filename="loveautogroup-google-vehicle-ads.csv"',
      "Cache-Control": FEED_CACHE_HEADER,
      ...feedCorsHeaders(),
    },
  });
};

export const onRequestOptions: PagesFunction = async () =>
  new Response(null, { status: 204, headers: feedCorsHeaders() });

function renderVehicleAdsCsv(vehicles: FeedVehicle[]): string {
  const headers = [
    // Required
    "id",
    "title",
    "vin",
    "store_code", // top-level = in_store fulfillment (answer 14154094)
    "brand",
    "model",
    "year",
    "condition",
    "availability",
    "mileage",
    "color",
    "price",
    "image_link",
    "link", // VDP
    "link_template", // VDP with {store_code} placeholder (in-store offers)
    "google_product_category",
    // Optional / recommended
    "trim",
    "additional_image_link",
    "description",
  ];

  const rows = vehicles.map((v) => {
    // RAW PHOTOS ONLY (owner, 2026-12-10, applying for Vehicle Ads).
    // fetchInventory() puts the branded baked hero in slot 0 for every
    // feed. Google's vehicle ads image policy bans logos, dealer names,
    // contact info and promotional overlays, which is exactly what the
    // bake adds, so this feed drops it and leads with the raw hero.
    // Every other feed keeps the branded photo.
    const bakedUrl = v.bakedHeroUrl
      ? rewritePhotoHost(v.bakedHeroUrl) ?? v.bakedHeroUrl
      : null;
    const photos = (v.photos ?? []).filter(
      (p) => p.url !== bakedUrl && p.url !== v.bakedHeroUrl
    );
    const heroUrl = photos[0]?.url ?? "";
    const additional = photos
      .slice(1, 1 + MAX_ADDITIONAL_IMAGES)
      .map((p) => p.url)
      .join(",");

    const price = v.retailPrice ? `${v.retailPrice} USD` : "";
    // Unit token must be "miles" or "km" (answer 14156166).
    const mileage = v.mileage ? `${v.mileage} miles` : "";
    const vdpUrl = v.vdpUrl ?? DEALER.website;

    const titleParts = [v.year, v.make, v.model, v.trim].filter(Boolean);
    const title = titleParts.join(" ");

    return [
      v.id,
      title,
      v.vin,
      DEALER.googleStoreCode,
      v.make, // brand = manufacturer (answer 11192663)
      v.model,
      v.year,
      "Used", // Title Case per vehicle ads spec — every Love Auto vehicle is used
      "in_stock", // required; feed already filtered to Available/null status vehicles
      mileage,
      v.exteriorColor ?? "",
      price,
      heroUrl,
      vdpUrl,
      `${vdpUrl}?store={store_code}`,
      "Vehicles & Parts > Vehicles > Motor Vehicles > Cars, Trucks & Vans",
      v.trim ?? "",
      additional,
      v.description ?? "",
    ]
      .map(csvCell)
      .join(",");
  });

  return [headers.join(","), ...rows].join("\r\n") + "\r\n";
}
