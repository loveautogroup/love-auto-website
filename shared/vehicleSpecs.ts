/**
 * The car-page facts the DMS publishes beyond the basics: horsepower, MPG,
 * doors, seats, fuel tank, towing, roof, wheels, keys, owner's manual and the
 * government crash-test ratings (owner, 2026-12-18).
 *
 * PARITY CHAIN: Railway routers/public.py (snake_case) -> DMS proxy
 * /api/v1/public/inventory (camelCase) -> pickSpecFields() here, called by
 * BOTH website adapters (src/lib/dmsInventory.ts for the build and
 * functions/api/inventory.ts for /api/inventory), then by the two
 * SyncedVehicle -> Vehicle mappers. One picker so the copies cannot drift.
 * The DMS repo's scripts/check-field-parity.mjs checks every key live.
 *
 * Pure: no Cloudflare or Node globals, so the edge functions can import it.
 *
 * Every value here becomes a sentence on a page or a line in Google's data
 * about the car. A field we cannot read cleanly is left out, never guessed.
 */

export interface NhtsaRatings {
  overall: number;
  frontalDriver: number | null;
  frontalPassenger: number | null;
  sideDriver: number | null;
  sidePassenger: number | null;
  sidePole: number | null;
  rollover: number | null;
}

export interface VehicleSpecFields {
  /** "Automatic" / "Manual" / "CVT": the transmission KIND. */
  transmissionType?: string | null;
  engineCylinders?: number | null;
  engineDisplacement?: string | null;
  engineHp?: number | null;
  torque?: string | null;
  cityMpg?: number | null;
  highwayMpg?: number | null;
  mpgCombined?: number | null;
  doors?: number | null;
  passengerCapacity?: number | null;
  fuelTankGallons?: string | null;
  towingCapacity?: string | null;
  roofType?: string | null;
  wheelDescription?: string | null;
  keySets?: number | null;
  /** true only when the record says the manual is in the car. */
  ownersManual?: boolean | null;
  nhtsaRatings?: NhtsaRatings | null;
}

function posInt(x: unknown): number | null {
  const n = Number(x);
  return x != null && x !== "" && Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

function text(x: unknown): string | null {
  return typeof x === "string" && x.trim() ? x.trim() : null;
}

function star(x: unknown): number | null {
  const n = Number(x);
  return x != null && Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

function pickRatings(x: unknown): NhtsaRatings | null {
  if (!x || typeof x !== "object") return null;
  const r = x as Record<string, unknown>;
  const overall = star(r.overall);
  if (overall == null) return null;
  return {
    overall,
    frontalDriver: star(r.frontalDriver),
    frontalPassenger: star(r.frontalPassenger),
    sideDriver: star(r.sideDriver),
    sidePassenger: star(r.sidePassenger),
    sidePole: star(r.sidePole),
    rollover: star(r.rollover),
  };
}

/** The spec fields from any layer's camelCase row, cleaned. Absent, blank,
 *  zero and out-of-range values all come back null. */
export function pickSpecFields(raw: object | null | undefined): Required<VehicleSpecFields> {
  const v = (raw ?? {}) as Record<string, unknown>;
  return {
    transmissionType: text(v.transmissionType),
    engineCylinders: posInt(v.engineCylinders),
    engineDisplacement: text(v.engineDisplacement),
    engineHp: posInt(v.engineHp),
    torque: text(v.torque),
    cityMpg: posInt(v.cityMpg),
    highwayMpg: posInt(v.highwayMpg),
    mpgCombined: posInt(v.mpgCombined),
    doors: posInt(v.doors),
    passengerCapacity: posInt(v.passengerCapacity),
    fuelTankGallons: text(v.fuelTankGallons),
    towingCapacity: text(v.towingCapacity),
    roofType: text(v.roofType),
    wheelDescription: text(v.wheelDescription),
    keySets: posInt(v.keySets),
    ownersManual: v.ownersManual === true ? true : null,
    nhtsaRatings: pickRatings(v.nhtsaRatings),
  };
}

/** "2.5L" / "2.5" / "2.5 L" -> 2.5, else null. */
export function displacementLitres(d: string | null | undefined): number | null {
  const m = /^\s*(\d{1,2}(?:\.\d{1,2})?)\s*(?:l|liters?|litres?)?\s*$/i.exec(d ?? "");
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 0.6 && n <= 8.5 ? n : null;
}

/** Horsepower and torque as plain words: "182 hp" / "176 lb-ft of torque".
 *  Torque is free text on the record; a bare number gets its unit. */
function torqueText(t: string | null | undefined): string | null {
  const s = (t ?? "").trim();
  if (!s) return null;
  if (/^\d{2,4}$/.test(s)) return `${s} lb-ft of torque`;
  return /torque/i.test(s) ? s : `${s} of torque`;
}

/**
 * The engine in plain English: "2.5L 4-cylinder, 182 hp, 176 lb-ft of torque".
 * Built from the structured facts (displacement + cylinder count) so no
 * engine code or "4V" valve badge reaches a shopper; falls back to the DMS's
 * own plain-English `engine` string when they are missing. Empty string when
 * nothing is known, which hides the row.
 */
export function engineSummary(v: {
  engine?: string | null;
  engineCylinders?: number | null;
  engineDisplacement?: string | null;
  engineHp?: number | null;
  torque?: string | null;
}): string {
  const litres = displacementLitres(v.engineDisplacement);
  const cyl = posInt(v.engineCylinders);
  let base = "";
  if (litres != null && cyl != null && cyl >= 2 && cyl <= 16) {
    base = `${litres.toFixed(1)}L ${cyl}-cylinder`;
  } else {
    base = (v.engine ?? "").trim();
    if (!base && litres != null) base = `${litres.toFixed(1)}L`;
    if (!base && cyl != null && cyl >= 2 && cyl <= 16) base = `${cyl}-cylinder`;
  }
  const hp = posInt(v.engineHp);
  const parts = [base, hp != null ? `${hp} hp` : "", torqueText(v.torque) ?? ""].filter(Boolean);
  return parts.join(", ");
}

/**
 * Manual or automatic, for keeping the two buyers apart (owner, 2026-12-18:
 * the manual #11448 must not be suggested on the automatic #11462). CVT and
 * dual-clutch count as automatic. null when the record does not say.
 */
export function transmissionKind(v: {
  transmissionType?: string | null;
  transmission?: string | null;
}): "manual" | "automatic" | null {
  for (const raw of [v.transmissionType, v.transmission]) {
    const s = (raw ?? "").toLowerCase();
    if (!s.trim()) continue;
    // "Automated manual" and "manual mode" shifters are automatics.
    if (/automat|\bauto\b|cvt|continuously|dual[- ]clutch|dct|e-?cvt|direct drive|single[- ]speed/.test(s)) {
      return "automatic";
    }
    if (/manual|standard|stick/.test(s)) return "manual";
  }
  return null;
}

/** "16.6" -> "16.6 gallons"; free text with its own unit stays as typed. */
export function fuelTankText(g: string | null | undefined, gallonsWord = "gallons"): string {
  const s = (g ?? "").trim();
  if (!s || /^0+(\.0+)?$/.test(s)) return "";
  return /^\d{1,3}(\.\d{1,2})?$/.test(s) ? `${s} ${gallonsWord}` : s;
}

/** "1500" -> "1,500 lbs"; "Not recommended", "N/A", "0" and blanks say nothing. */
export function towingText(t: string | null | undefined): string {
  const s = (t ?? "").trim();
  if (!s || /^(0+|n\/?a|none|no|not recommended|not rated)$/i.test(s)) return "";
  if (/^\d{3,5}$/.test(s)) return `${Number(s).toLocaleString("en-US")} lbs`;
  return s;
}

/** Roof as typed; "None" / "Standard" / "No" mean there is nothing to show. */
export function roofText(r: string | null | undefined): string {
  const s = (r ?? "").trim();
  if (!s || /^(none|standard|no|n\/?a|solid|hard ?top)$/i.test(s)) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** "18in alloy" -> "18-inch alloy". */
export function wheelText(w: string | null | undefined): string {
  const s = (w ?? "").trim();
  if (!s) return "";
  const out = s.replace(/\b(\d{2})\s*(?:in\.?|inch(?:es)?|")(?=\s|$|-)/i, "$1-inch");
  return out.charAt(0).toUpperCase() + out.slice(1);
}
