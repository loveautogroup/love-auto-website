/**
 * Cloudflare Pages Function: /es/inventory/[slug]
 *
 * One job only. When a Spanish car page 404s because the car's name (and so
 * its address) changed in the DMS, send the old address to the car's current
 * Spanish page with a 301. Every other response passes through untouched, so
 * the static Spanish pages behave exactly as they did before this existed.
 *
 * The English twin does the same inside functions/inventory/[slug].ts. Search
 * Console listed /es/inventory/2015-lexus-ct-200h-11438/ and
 * /es/inventory/2007-mercedes-benz-slk350-slk350-11415/ as 404s on 2026-12-10
 * while both cars were for sale under new addresses.
 */

import { findRenamedVehicleSlug, type VehicleForSlug } from "../../../shared/slug";

const DMS_PUBLIC_URL =
  "https://dms.loveautogroup.net/api/v1/public/inventory";

export const onRequest: PagesFunction = async (context) => {
  const staticResponse = await context.next();
  if (staticResponse.status !== 404) return staticResponse;

  const slug = (context.params as Record<string, string>).slug;
  if (!slug) return staticResponse;

  try {
    const res = await fetch(DMS_PUBLIC_URL, {
      headers: { Accept: "application/json" },
      cf: { cacheTtl: 30, cacheEverything: false },
    });
    if (!res.ok) return staticResponse;
    const raw = (await res.json()) as
      | VehicleForSlug[]
      | { data?: VehicleForSlug[] };
    const vehicles = Array.isArray(raw) ? raw : raw?.data ?? [];

    const renamed = findRenamedVehicleSlug(vehicles, slug);
    if (!renamed) return staticResponse;

    const from = new URL(context.request.url);
    const to = new URL(`/es/inventory/${renamed}/`, from);
    to.search = from.search;
    return Response.redirect(to.toString(), 301);
  } catch {
    // Feed unreachable: keep the plain 404 rather than guess.
    return staticResponse;
  }
};
