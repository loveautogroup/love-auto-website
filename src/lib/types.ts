import type { VehicleSpecFields } from "../../shared/vehicleSpecs";

/** Spec fields (engineHp, cityMpg, doors, nhtsaRatings...) come from
 *  VehicleSpecFields: shared/vehicleSpecs.ts, owner 2026-12-18. */
export interface Vehicle extends VehicleSpecFields {
  id: string;
  slug: string;
  vin: string;
  stockNumber: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  price: number;
  mileage: number;
  exteriorColor: string;
  interiorColor: string;
  drivetrain: string;
  transmission: string;
  engine: string;
  bodyStyle: string;
  fuelType: string;
  /** "Salvage" or "Rebuilt". Empty on a clean title, which is the norm. */
  titleBrand?: string;
  description: string;
  features: string[];
  images: string[];
  /** Branded hero with baked badges — og:image / social preview only. */
  bakedHeroUrl?: string | null;
  /** The DMS workspace's per-vehicle "Website URL" overlay switch, resolved
   *  against the dealer defaults. Read by VehicleCard and PhotoGallery through
   *  shared/urlBadgeVisibility.ts. Absent = shown. PARITY CHAIN:
   *  routers/public.py -> DMS proxy -> functions/api/inventory.ts -> here. */
  websiteBadgeEnabled?: boolean;
  /** Resolved hero badge pills (FINAL design 2026-10-04; Railway badge_pills.py). PARITY CHAIN. */
  badgePills?: string[];
  /** The car page's own badge row (Specs & Listing tab, 2026-12-18), separate
   *  from the hero pills. PARITY CHAIN: Railway public.py website_badges -> DMS
   *  proxy websiteBadges -> functions/api/inventory.ts -> here. */
  websiteBadges?: string[];
  /** Questions buyers ask, answered by the owner for this car (Specs & Listing
   *  tab). Only answered ones arrive. PARITY CHAIN as websiteBadges; VDPFAQ shows them. */
  buyerQuestions?: Array<{ q: string; a: string }>;
  status: "available" | "sale-pending" | "sold" | "coming-soon";
  /** ISO date the car sold. Present only on recently-sold rows — Railway emits
   *  sold cars for 30 days so their VDP keeps working. PARITY CHAIN:
   *  routers/public.py -> DMS proxy -> functions/api/inventory.ts -> here. */
  soldDate?: string | null;
  /** false = SOLD car whose floor plan is still open; hidden from LISTS only (its VDP still loads). Undefined = shown. */
  showInSoldList?: boolean;
  dateInStock: string;
  daysOnLot: number;
  /** Public feed flag — true if vehicle had a price decrease in the
   *  last 14 days. Powers the "Recently Reduced" badge on cards + VDP.
   *  Backend logs decreases via pricing_history.log_price_change()
   *  on every dashboard PATCH that changes asking_price. Defaults to
   *  false when absent (back-compat with seed inventory). */
  recentlyReduced?: boolean;
  /** Phase 2 photo pipeline — R2-hosted walkaround video URL.
   *  Null in Phase 1 (VDPWalkaround renders nothing when null).
   *  Populated once Lisa's WalkAroundScreen uploads to R2. */
  walkaroundUrl?: string | null;
  /** Phase 2 photo pipeline — poster frame URL shown before video loads.
   *  Falls back to hero image when null. */
  walkaroundPosterUrl?: string | null;
  /** AS-IS sale flag. True for all Love Auto vehicles (no dealer warranty).
   *  Surfaced from Railway public feed as `as_is`. Defaults to true when
   *  absent (back-compat with KV snapshots that predate the field). */
  asIs?: boolean;
  /** Known defects disclosed by the seller per Diane's legal workflow.
   *  Null when none have been documented. Shown on the VDP so buyers
   *  can make an informed decision before purchase. */
  knownIssues?: string | null;
}

export interface ContactFormData {
  name: string;
  phone: string;
  email: string;
  message: string;
  vehicleOfInterest?: string;
}

export interface FinancingFormData {
  name: string;
  phone: string;
  email: string;
  vehicleOfInterest?: string;
  creditScore: string;
  monthlyBudget: string;
}

export interface TradeInFormData {
  vehicleYear: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleTrim: string;
  vehicleMileage: string;
  condition: "excellent" | "good" | "fair" | "poor";
  name: string;
  phone: string;
  email: string;
}
