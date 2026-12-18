import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchGlobalBadgeConfig } from "@/lib/dmsInventory";
import { resolveVehicle, vehicleStaticParams } from "@/lib/vdpRoute";
import { VehicleSchema, BreadcrumbSchema } from "@/components/StructuredData";
import { applyPhotoOrder } from "@/data/photoOrder";
import { SITE_CONFIG } from "@/lib/constants";
import { vehicleTitle } from "@/lib/vehicleTitle";
import { TrackedPhoneLink } from "@/components/TrackedLink";
import VDPLivePhotos from "@/components/VDPLivePhotos";
import VDPNotifyWhenReady from "@/components/VDPNotifyWhenReady";
import VDPTabs from "@/components/VDPTabs";
import VDPTrustStrip from "@/components/VDPTrustStrip";
import VDPPaymentCalculator from "@/components/VDPPaymentCalculator";
import VDPOutTheDoor from "@/components/VDPOutTheDoor";
import VDPMarketPrice from "@/components/VDPMarketPrice";
import MobileCalculatorButton from "@/components/MobileCalculatorButton";
import VDPFAQ from "@/components/VDPFAQ";
import VDPHighlights from "@/components/VDPHighlights";
import VDPReviews from "@/components/VDPReviews";
import VDPInquireButton from "@/components/VDPInquireButton";
import VDPTestDriveButton from "@/components/VDPTestDriveButton";
import VDPTextUsLink from "@/components/VDPTextUsLink";
import VDPVinSignal from "@/components/VDPVinSignal";
import VDPTracker from "@/components/VDPTracker";
import SiteBreadcrumb from "@/components/SiteBreadcrumb";
import { BRANDS } from "@/data/brands";
import { MODEL_LANDINGS } from "@/data/modelLandings";
import T from "@/components/T";
import {
  VDPLivePrice,
  VDPLiveMileage,
  VDPLiveStatus,
} from "@/components/VDPLivePrice";
import {
  VDPCarfaxButton,
  VDPMarketPriceWrap,
} from "@/components/VDPMerchandisingWrappers";
import VDPWalkaround from "@/components/VDPWalkaround";
import VDPCarFeatures from "@/components/VDPCarFeatures";
import { MERCHANDISING, resolveOverlay } from "@/data/merchandising";
import SimilarVehiclesCarousel from "@/components/SimilarVehiclesCarousel";

function estimateMonthlyPayment(
  price: number,
  downPayment = 1000,
  apr = 0.0699,
  termMonths = 60
): number {
  const principal = price - downPayment;
  if (principal <= 0) return 0;
  const monthlyRate = apr / 12;
  return Math.round(
    (principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
      (Math.pow(1 + monthlyRate, termMonths) - 1)
  );
}

// Both live in src/lib/vdpRoute.ts so /es/inventory/[slug]/ publishes the
// exact same vehicle set and resolves each slug identically.
export async function generateStaticParams() {
  return vehicleStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await resolveVehicle(slug);
  if (!vehicle) return {};

  // Mark's approved VDP title template with fallback for trim overflow.
  // Full form: "{Year} {Make} {Model} {Trim} for Sale | Love Auto Group"
  // If over 60 chars, drop the trim to keep Google SERP clean.
  // E3: trim can legitimately be empty now (dedupeTrim strips a trim that
  // just repeats the model) — join with filter(Boolean) so empty trims
  // can't leave a double space in the <title>.
  const base = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  // A sold car must not be titled "for Sale" — that is what shows in a browser
  // tab, a shared link and any search result that still carries the old title.
  const saleSuffix = vehicle.status === "sold" ? "(Sold)" : "for Sale";
  const withTrim = `${[base, vehicle.trim].filter(Boolean).join(" ")} ${saleSuffix} | Love Auto Group`;
  const withoutTrim = `${base} ${saleSuffix} | Love Auto Group`;
  const title = withTrim.length <= 60 ? withTrim : withoutTrim;

  const formattedMileage = new Intl.NumberFormat().format(vehicle.mileage);
  const description = `${[base, vehicle.trim].filter(Boolean).join(" ")} for sale in Villa Park, IL. ${[`${formattedMileage} miles`, vehicle.drivetrain].filter(Boolean).join(", ")}. Carefully selected at Love Auto Group.`;

  const url = `https://www.loveautogroup.net/inventory/${slug}/`;
  // Hero photo for social-share preview reflects Jordan's manifest, so
  // the Facebook/iMessage preview is the front 3/4 — not whatever
  // Dealer Center happened to export as image #1.
  const orderedImages = applyPhotoOrder(vehicle.slug, vehicle.images ?? []);
  // Fall back to site-wide OG image for vehicles with no photos yet so
  // Facebook/iMessage always renders *something* instead of a blank card.
  // Prefer the branded baked hero for social-share previews (Facebook,
  // iMessage) — it carries the dealer badges in the pixels. On-page hero
  // display still uses the raw photo + interactive HTML overlays.
  const ogImageUrl =
    vehicle.bakedHeroUrl ??
    orderedImages[0] ??
    "https://www.loveautogroup.net/og-image.png";
  const ogImageAlt = `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim} — Love Auto Group`;

  return {
    title,
    description,
    // A recently-sold car keeps a PAGE so links to it still land somewhere
    // useful, but it must never be INDEXED — Google would be advertising a car
    // nobody can buy, and it would compete with the live inventory in search.
    // The sitemap already excludes sold; this is the second half of that.
    // (Jeremiah, 2026-08-25.)
    ...(vehicle.status === "sold"
      ? { robots: { index: false, follow: true } }
      : {}),
    // Reciprocal with /es/inventory/<slug>/ — hreflang is ignored unless both
    // sides agree. Slash-terminated because production 308s the bare form.
    alternates: {
      canonical: url,
      languages: {
        "en-US": url,
        "es-US": `https://www.loveautogroup.net/es/inventory/${slug}/`,
        "x-default": url,
      },
    },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "Love Auto Group",
      // width/height are required for Facebook crawler to reliably render
      // the preview card without timing out on a dimension-detection fetch.
      images: [{ url: ogImageUrl, width: 1200, height: 900, alt: ogImageAlt }],
    },
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [vehicle, badgeConfig] = await Promise.all([
    resolveVehicle(slug),
    fetchGlobalBadgeConfig(),
  ]);
  if (!vehicle) notFound();

  // Sold within Railway's 30-day window. The car still has a page (a link from
  // CarGurus, a text or a bookmark should land on the car, not a dead end) but
  // it is not for sale, so nothing on the page may invite a purchase.
  const isSold = vehicle.status === "sold";

  // The make's brand page (/brands/subaru/ etc.), when we have one. It goes in
  // the breadcrumb so every car page links to its brand page: Anna's 12-07
  // report had /brands/subaru/ at spots 8-9 for Subaru searches near
  // Countryside, and internal links are what move a page onto page 1.
  const brand = BRANDS.find(
    (b) => b.displayName.toLowerCase() === vehicle.make.toLowerCase(),
  );

  // The model's own page (/used/subaru-forester/ etc.), when we have one. It
  // sits between the brand page and the car in the breadcrumb, so every
  // Forester, Crosstrek or Outback page links to its model page. Anna's
  // finding: Subaru searches see us at spots 8-9 with no clicks.
  const modelLanding = MODEL_LANDINGS.find(
    (x) =>
      x.make.toLowerCase() === vehicle.make.toLowerCase() &&
      typeof vehicle.model === "string" &&
      x.modelMatch.test(vehicle.model.trim()),
  );

  // Prices render EXACTLY as priced (supersedes E3's floor — see VDPLivePrice).
  const priceHasCents = Math.round(vehicle.price * 100) % 100 !== 0;
  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: priceHasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(vehicle.price);

  const formattedMileage = new Intl.NumberFormat("en-US").format(
    vehicle.mileage
  );

  const monthlyPayment = estimateMonthlyPayment(vehicle.price);

  // Nationwide-shipping badge — rendered under the CARFAX button (desktop + mobile).
  const shippingBanner = (
    <div className="flex items-center gap-2.5">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6 text-brand-red shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1" />
      </svg>
      <div className="leading-tight">
        <div className="text-sm font-semibold text-brand-gray-900">
          <T path={["vdpChrome", "shipsAnywhere"]} />
        </div>
        <div className="text-[11px] text-brand-gray-500">
          <T path={["vdpChrome", "nationwideDelivery"]} />
        </div>
      </div>
    </div>
  );

  // Nationwide-delivery card (black box) — shown under the CARFAX button.
  const deliveryCard = (
                <div className="bg-brand-navy border-t-2 border-brand-red p-5 flex items-start gap-3">
                  <div className="shrink-0 mt-0.5 w-9 h-9 bg-white/10 flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white leading-tight"><T path={["delivery", "heading"]} /></p>
                    <p className="text-xs text-white/70 mt-1 leading-snug">
                      <T path={["delivery", "body"]} />
                    </p>
                    <TrackedPhoneLink
                      location="vdp_delivery_card"
                      href={`tel:${SITE_CONFIG.phoneRaw}`}
                      className="inline-block mt-2 text-xs font-bold uppercase tracking-[0.06em] text-brand-red bg-white px-3 py-1.5 hover:bg-brand-red hover:text-white transition-colors"
                    >
                      {SITE_CONFIG.phone} <T path={["delivery", "ctaSuffix"]} />
                    </TrackedPhoneLink>
                  </div>
                </div>
  );

  // Pull merchandising overlay for market estimate (Jordan-researched).
  // Pass `recentlyReduced` so the build-time hero status pill auto-flips to
  // "Price Reduced" when the DMS public feed reports a price drop in the
  // last 14 days (PhotoGallery's runtime hook also receives the same flag,
  // so the SSR + hydrated states agree).
  const overlay = resolveOverlay(
    vehicle.vin,
    vehicle.daysOnLot,
    vehicle.status,
    vehicle.recentlyReduced ?? false
  );

  // Default Text Us number for the build-time render. The VDPTextUsLink
  // client component will fetch /api/merchandising on mount and override
  // with overlay.textPhone if Jordan/Jeremiah set one in the DMS — that's
  // the runtime path. Server-rendered HTML uses this default so users
  // without JS still get a working link.
  const textPhoneDefault =
    overlay.textPhone ?? MERCHANDISING.textPhone ?? SITE_CONFIG.phoneRaw;
  const textBodyRaw = `Hi! I'm interested in the ${vehicle.year} ${vehicle.make} ${vehicle.model} on your website.`;

  return (
    <>
      {/* Tells the floating TextUsButton in the root layout which vehicle
          we're on, so it can pick up overlay.textPhone from the merchandising
          config. Renders nothing. */}
      <VDPVinSignal vin={vehicle.vin} />
      <VDPTracker
        vehicle={{
          vin: vehicle.vin,
          year: vehicle.year,
          make: vehicle.make,
          model: vehicle.model,
          trim: vehicle.trim,
          price: vehicle.price,
          stockNumber: vehicle.stockNumber,
        }}
      />
      <VehicleSchema vehicle={vehicle} />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "https://www.loveautogroup.net/" },
          { name: "Inventory", url: "https://www.loveautogroup.net/inventory/" },
          ...(brand
            ? [{ name: `Used ${brand.displayName}`, url: `https://www.loveautogroup.net/brands/${brand.slug}/` }]
            : []),
          ...(modelLanding
            ? [{ name: `Used ${modelLanding.make} ${modelLanding.model}`, url: `https://www.loveautogroup.net/used/${modelLanding.slug}/` }]
            : []),
          {
            name: vehicleTitle(vehicle),
            url: `https://www.loveautogroup.net/inventory/${vehicle.slug}/`,
          },
        ]}
      />

      {/* SOLD banner — the first thing a visitor sees, above the fold, before
          any price or CTA. A sold car keeps its page so links to it still work;
          the banner is what stops the page reading as a live listing. */}
      {isSold && (
        <div className="bg-[#dc2626] text-white">
          <div className="mx-auto max-w-7xl px-4 py-8 text-center sm:px-6 sm:py-10 lg:px-8">
            {/* The word itself, at headline scale. A shopper scrolling fast has
                to see this before they see a price and a photo of a car they
                cannot buy — the whole risk of keeping the page up. */}
            <p className="text-5xl font-black uppercase leading-none tracking-[0.2em] sm:text-7xl">
              Sold
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-base font-semibold sm:text-lg">
              This {vehicleTitle(vehicle)} found its new owner.
            </p>
            <p className="mx-auto mt-1 max-w-2xl text-sm text-white/80 sm:text-base">
              It is no longer available — but we usually have something close.
            </p>
            <a
              href="/inventory/"
              className="mt-6 inline-flex items-center gap-2 bg-white px-6 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#dc2626] transition-colors hover:bg-white/90"
            >
              See what we have now
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      <SiteBreadcrumb
        includeInventory
        trail={[
          ...(brand
            ? [{ label: `Used ${brand.displayName}`, href: `/brands/${brand.slug}/` }]
            : []),
          ...(modelLanding
            ? [{ label: `Used ${modelLanding.model}`, href: `/used/${modelLanding.slug}/` }]
            : []),
          { label: vehicleTitle(vehicle) },
        ]}
      />

      {/* pb-32 on mobile gives clearance for the fixed Call/Text/Calc bar
          (~76px tall). lg+ drops back to pb-16 since the sticky bar is hidden. */}
      <article className="max-w-7xl mx-auto px-4 pb-32 lg:pb-16">
        {/* Trust strip — quick brand signal above the gallery. Vehicle
            context gates "Free CARFAX Included" on this specific car's
            overlay (shared/carfaxVisibility.ts) — see VDPTrustStrip.tsx. */}
        <VDPTrustStrip
          vehicle={{
            vin: vehicle.vin,
            daysOnLot: vehicle.daysOnLot,
            status: vehicle.status,
            recentlyReduced: vehicle.recentlyReduced ?? false,
          }}
        />

        <div className="flex flex-col gap-8">
          {/* Above-the-fold summary (compact). Google vehicle-ads review
              needs name/price/VIN/mileage/availability visible on load; IL law
              needs the doc + e-filing fees itemized. Left = vehicle + price +
              fees; right = nationwide shipping. Internet Price === feed price. */}
          <div className="bg-white border-y-2 border-brand-red px-4 py-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              {/* Left — vehicle, price, fees */}
              <div className="min-w-0">
                <div className="flex items-baseline flex-wrap gap-x-3 gap-y-1">
                  <span className="text-base sm:text-lg font-bold text-brand-gray-900">
                    {vehicleTitle(vehicle)}
                  </span>
                  {vehicle.price > 0 && (
                    <span className="text-2xl font-bold text-brand-red leading-none">
                      <VDPLivePrice vin={vehicle.vin} fallback={formattedPrice} />
                    </span>
                  )}
                </div>
                <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 mt-1 text-xs text-brand-gray-600">
                  <span>
                    <VDPLiveMileage vin={vehicle.vin} fallback={formattedMileage} /> <T path={["vdpChrome", "miles"]} />
                  </span>
                  {vehicle.exteriorColor && (
                    <>
                      <span className="text-brand-gray-300">·</span>
                      <span>{vehicle.exteriorColor}</span>
                    </>
                  )}
                  <span className="text-brand-gray-300">·</span>
                  <VDPLiveStatus vin={vehicle.vin} fallback={vehicle.status} />
                  {vehicle.stockNumber && (
                    <>
                      <span className="text-brand-gray-300">·</span>
                      {/* Stock # published so a shopper can quote it back to
                          us. Lead bots match "do you still have 11415?" to a
                          vehicle; nobody quotes a VIN in an email. */}
                      <span className="font-mono text-brand-gray-400">
                        Stock #{vehicle.stockNumber}
                      </span>
                    </>
                  )}
                  {vehicle.vin && (
                    <>
                      <span className="text-brand-gray-300">·</span>
                      <span className="font-mono text-brand-gray-400">
                        VIN {vehicle.vin}
                      </span>
                    </>
                  )}
                </div>
                {/* No dealer fees is a purchase-cost claim — nothing left to
                    buy, so it never shows once the car is sold. */}
                {!isSold && (
                  <div className="inline-flex items-center gap-1.5 mt-2 border border-green-200 bg-green-50 px-2.5 py-1">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3.5 w-3.5 shrink-0 text-green-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-xs font-semibold text-green-800">
                      <T path={["vdpChrome", "noDealerFees"]} />
                    </span>
                  </div>
                )}
              </div>
              {/* Nationwide shipping invites arranging delivery of a car that's
                  gone — hidden once sold, same as the delivery card below. */}
              {!isSold && (
                <div className="flex items-center gap-2.5 shrink-0 border-t sm:border-t-0 sm:border-l border-brand-gray-200 pt-2.5 sm:pt-0 sm:pl-4">
                  {shippingBanner}
                </div>
              )}
            </div>
          </div>

          {/* Hero block — photos + tabbed details now span the full content
              width on every breakpoint. The right-side sidebar has been
              moved BELOW the hero (rendered later in this file) so the
              gallery dominates the page. */}
          <div className="min-w-0">
            {/* Photo Gallery — live-hydrates from the DMS feed once it
                loads, same as the price/mileage/status widgets below.
                Found in the website audit: this used to call PhotoGallery
                directly with the build-time image list only, so a photo
                reorder in the DMS reached the inventory grid card for the
                same vehicle within ~60s but never reached its own VDP
                until the next full site rebuild. */}
            <VDPLivePhotos
              vin={vehicle.vin}
              seedImages={vehicle.images}
              alt={`${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim} ${vehicle.exteriorColor}`}
              vehicle={vehicle}
              badgeConfig={badgeConfig}
            />

            {/* Coming Soon cars (no photos yet): "notify me when it's ready" puts the
                shopper on the waitlist for THIS car (owner, 2026-10-15). Disappears
                by itself once real photos reach the feed. */}
            <div className="mt-6">
              <VDPNotifyWhenReady
                vin={vehicle.vin}
                seedImages={vehicle.images}
                year={vehicle.year}
                make={vehicle.make}
                model={vehicle.model}
                trim={vehicle.trim}
                stockNumber={vehicle.stockNumber}
                isSold={isSold}
              />
            </div>

            {/* Desktop price + CTAs + Carfax + payment calculator —
                lives directly under the gallery (per Jeremiah, 2026-04-30).
                Previously sat at the bottom of the page below FAQ/Reviews;
                moving it up keeps the buying decision stack adjacent to
                the photos without burying it. Hidden on mobile — the
                existing lg:hidden title block + sticky CTA bar already
                cover that case. */}
            <div className="hidden lg:block mt-6 mb-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white border border-ink-200 p-6 space-y-5">
                  <div>
                    {/* h2, not h1 (SEO 2026-10-13): the mobile title below is the page's
                        one h1; both blocks are in the HTML at every width. */}
                    <h2 className="text-xl font-bold text-brand-gray-900">
                      {vehicleTitle(vehicle)}
                    </h2>
                    {vehicle.vin && (
                      <p className="text-xs text-brand-gray-400 mt-1 font-mono tracking-wide">
                        VIN: {vehicle.vin}
                        {vehicle.stockNumber ? ` · Stock #${vehicle.stockNumber}` : ""}
                      </p>
                    )}
                    {/* Jeremiah, 2026-09-15: no price and no monthly-payment
                        estimate once a car is sold — SOLD renders in the
                        price's own spot rather than just disappearing. */}
                    {isSold ? (
                      <p className="text-3xl font-bold text-brand-gray-500 uppercase tracking-wide mt-3">
                        <T path={["card", "sold"]} />
                      </p>
                    ) : (
                      <>
                        <p className="text-3xl font-bold text-brand-red mt-3">
                          <VDPLivePrice vin={vehicle.vin} fallback={formattedPrice} />
                        </p>
                        <p className="text-sm text-brand-gray-500 mt-1">
                          <T path={["card", "est"]} /> <span className="font-semibold">${monthlyPayment}<T path={["card", "perMo"]} /></span>*
                        </p>
                      </>
                    )}
                    <p className="text-sm text-brand-gray-500 mt-1">
                      <VDPLiveMileage vin={vehicle.vin} fallback={formattedMileage} /> <T path={["vdpChrome", "miles"]} /> · {vehicle.drivetrain}
                    </p>
                    {/* CarGurus Deal Rating Badge (STYLE1) - next to the price */}
                    {vehicle.vin && vehicle.price > 0 && (
                      <span
                        data-cg-vin={vehicle.vin}
                        data-cg-price={String(Math.round(vehicle.price))}
                        className="block mt-3 empty:hidden [&_img]:inline-block [&_img]:max-w-full"
                      />
                    )}
                  </div>

                  <VDPLiveStatus vin={vehicle.vin} fallback={vehicle.status} />

                  <div className="space-y-3">
                    {/* Call / Text — two flat rectangular buttons side by
                        side, per the redesign spec (was two full-width
                        stacked rounded pills). */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <TrackedPhoneLink
                        location="vdp_sidebar"
                        href={`tel:${SITE_CONFIG.phoneRaw}`}
                        className="flex items-center justify-center gap-2 bg-brand-green hover:bg-green-700 text-white py-3.5 text-[12px] font-bold uppercase tracking-[0.06em] transition-colors"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                          />
                        </svg>
                        <T path={["vdpChrome", "call"]} />
                      </TrackedPhoneLink>
                      <VDPTextUsLink
                        vin={vehicle.vin}
                        defaultPhone={textPhoneDefault}
                        bodyText={textBodyRaw}
                        location="vdp_sidebar"
                        className="flex items-center justify-center gap-2 bg-brand-red hover:bg-brand-red-dark text-white py-3.5 text-[12px] font-bold uppercase tracking-[0.06em] transition-colors"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                          <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
                        </svg>
                        <T path={["vdpChrome", "textUs"]} />
                      </VDPTextUsLink>
                    </div>
                    <p className="text-center text-xs text-brand-gray-500 -mt-1.5">{SITE_CONFIG.phone}</p>
                    {/* Credit application / financing CTA + "ask about this
                        car" — both imply this specific car can still be
                        bought, so neither shows once it's sold. */}
                    {!isSold && (
                      <>
                        <a
                          href="/financing/"
                          className="flex items-center justify-center gap-2 w-full border border-brand-gray-900 hover:bg-brand-gray-900 hover:text-white text-brand-gray-900 py-3.5 text-[12px] font-bold uppercase tracking-[0.06em] transition-colors"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <T path={["ctas", "getPreApproved"]} />
                        </a>
                        <VDPInquireButton
                          vehicleLabel={`${vehicle.year} ${vehicle.make} ${vehicle.model}${vehicle.trim ? " " + vehicle.trim : ""}`}
                          vehicleVin={vehicle.vin}
                          className="w-full"
                        />
                      </>
                    )}
                    {/* Test drive request - LEAD ONLY. Captures a preferred
                        day + time window and lands in the normal lead
                        pipeline tagged "website-test-drive". Books nothing;
                        we call back to confirm. Outlined on purpose so it
                        sits below the solid Call CTA in the hierarchy. */}
                    {!isSold && (
                      <VDPTestDriveButton
                      vehicleLabel={`${vehicle.year} ${vehicle.make} ${vehicle.model}${vehicle.trim ? " " + vehicle.trim : ""}`}
                      vehicleVin={vehicle.vin}
                      stockNumber={vehicle.stockNumber}
                      make={vehicle.make}
                      model={vehicle.model}
                      className="w-full"
                    />
                    )}
                  </div>
                </div>

                {/* Card 2 — Carfax shield CTA */}
                <div className="bg-white border border-ink-200 p-6 flex flex-col justify-center">
                  <VDPCarfaxButton
                    vin={vehicle.vin}
                    daysOnLot={vehicle.daysOnLot}
                    vehicleStatus={vehicle.status}
                    variant="wide"
                  />
                  {/* Delivery card offers to ship a car that no longer exists
                      to ship — hidden once sold. CARFAX above stays: it's
                      history, not a purchase invitation. */}
                  {!isSold && (
                    <div className="mt-4">
                      {deliveryCard}
                    </div>
                  )}
                </div>

                {/* Out-the-door estimate (owner, 2026-10-21): price + Illinois tax,
                    title and plates for the buyer's ZIP; no dealer fees. */}
                {!isSold && (
                  <VDPOutTheDoor vehiclePrice={vehicle.price} />
                )}

                {/* Card 3 — payment calculator */}
                <div className="bg-white border border-ink-200 p-6">
                  {!isSold && (
                  <VDPPaymentCalculator
                    vehiclePrice={vehicle.price}
                    vehicleSlug={vehicle.slug}
                    vehicleLabel={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                    vehicleVin={vehicle.vin}
                    vehicleStock={vehicle.stockNumber}
                  />
                )}
                </div>

              </div>
            </div>

            {/* Vehicle Title (mobile) */}
            <div className="lg:hidden mt-6 mb-4">
              <h1 className="text-2xl font-bold text-brand-gray-900">
                {vehicleTitle(vehicle)}
              </h1>
              {vehicle.vin && (
                <p className="text-xs text-brand-gray-400 mt-1 font-mono tracking-wide">
                  VIN: {vehicle.vin}
                  {vehicle.stockNumber ? ` · Stock #${vehicle.stockNumber}` : ""}
                </p>
              )}
              {/* Same isSold branch as the desktop card above — SOLD in the
                  price's spot, no monthly-payment estimate. */}
              {isSold ? (
                <p className="text-3xl font-bold text-brand-gray-500 uppercase tracking-wide mt-2">
                  <T path={["card", "sold"]} />
                </p>
              ) : (
                <div className="flex items-baseline gap-3 mt-2">
                  <p className="text-3xl font-bold text-brand-red">
                    <VDPLivePrice vin={vehicle.vin} fallback={formattedPrice} />
                  </p>
                  <p className="text-sm text-brand-gray-500">
                    <T path={["card", "est"]} /> ${monthlyPayment}<T path={["card", "perMo"]} />*
                  </p>
                </div>
              )}
              <p className="text-sm text-brand-gray-500 mt-1">
                <VDPLiveMileage vin={vehicle.vin} fallback={formattedMileage} /> <T path={["vdpChrome", "miles"]} /> · {vehicle.drivetrain} · {vehicle.exteriorColor}
              </p>
              {/* CarGurus Deal Rating Badge (STYLE1) - mobile, next to the price */}
              {vehicle.vin && vehicle.price > 0 && (
                <span
                  data-cg-vin={vehicle.vin}
                  data-cg-price={String(Math.round(vehicle.price))}
                  className="block mt-3 empty:hidden [&_img]:inline-block [&_img]:max-w-full"
                />
              )}
              {/* Mobile Show Carfax — inline next to the title so it's
                  impossible to miss. Client wrapper picks up runtime overlay
                  changes from the DMS panel without a site rebuild. */}
              <VDPCarfaxButton
                vin={vehicle.vin}
                daysOnLot={vehicle.daysOnLot}
                vehicleStatus={vehicle.status}
                variant="inline"
              />
              {/* Delivery card + financing CTA both invite buying this car —
                  neither belongs once it's sold. */}
              {!isSold && (
                <>
                  <div className="mt-3">{deliveryCard}</div>
                  <a
                    href="/financing/"
                    className="mt-3 flex items-center justify-center gap-2 w-full bg-brand-red hover:bg-brand-red-dark text-white py-3.5 text-[12px] font-bold uppercase tracking-[0.06em] transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <T path={["ctas", "getPreApproved"]} />
                  </a>
                </>
              )}
              {/* Test drive request (mobile) - same LEAD-ONLY flow as the
                  desktop CTA card above. */}
              {!isSold && (
                      <VDPTestDriveButton
                vehicleLabel={`${vehicle.year} ${vehicle.make} ${vehicle.model}${vehicle.trim ? " " + vehicle.trim : ""}`}
                vehicleVin={vehicle.vin}
                stockNumber={vehicle.stockNumber}
                make={vehicle.make}
                model={vehicle.model}
                className="mt-3 w-full"
              />
                    )}
            </div>

            {/* Out-the-door estimate, phone layout (the desktop copy sits in the
                sidebar, which phones never show). */}
            {!isSold && (
              <VDPOutTheDoor vehiclePrice={vehicle.price} className="lg:hidden mb-4" />
            )}

            {/* Market price comparison — only renders when Jordan has set
                a marketEstimate in the merchandising overlay. Client wrapper
                picks up runtime KV updates without rebuilding. Nothing to
                compare once the car's own price is hidden. */}
            {!isSold && (
              <VDPMarketPriceWrap
                vin={vehicle.vin}
                daysOnLot={vehicle.daysOnLot}
                vehicleStatus={vehicle.status}
                askingPrice={vehicle.price}
              />
            )}

            {/* The car page's own badge row (Specs & Listing tab, 2026-12-18).
                Separate from the hero pills; nothing on a sold car. */}
            {!isSold && <VDPHighlights badges={vehicle.websiteBadges} />}

            {/* The car's own feature list (owner, 2026-09-15). It replaced the
                recon checklist, which read the same on every vehicle. Renders
                nothing when the record holds no features. */}
            {vehicle.features && vehicle.features.length > 0 && (
              <div className="mt-4 lg:mt-6">
                <VDPCarFeatures features={vehicle.features} />
              </div>
            )}

            {/* E1-r (2026-07-21, Jeremiah): AS-IS disclosure panel removed —
                the asIs flag defaults true for every vehicle, which mislabeled
                cars that are not sold as-is. Warranty/as-is terms are settled
                in the signing documents for the actual sale. Known-issues
                transparency kept below as a neutral condition note. */}
            {vehicle.knownIssues && vehicle.knownIssues.trim() !== "" && (
              <div className="mt-4 lg:mt-6 border border-ink-200 bg-ink-100 px-4 py-3 sm:px-5 sm:py-4">
                <h2 className="text-sm font-semibold text-brand-gray-900">
                  <T path={["vdpChrome", "conditionNotes"]} />
                </h2>
                <p className="mt-1 text-sm text-brand-gray-700 leading-snug whitespace-pre-line">
                  {vehicle.knownIssues}
                </p>
              </div>
            )}

            {/* Tabbed Content — Overview, Features, History, Financing */}
            <VDPTabs
              vehicle={vehicle}
              formattedPrice={formattedPrice}
              formattedMileage={formattedMileage}
              monthlyPayment={monthlyPayment}
            />

            {/* Walkaround video — Phase 2 photo pipeline. Renders nothing
                when walkaroundUrl is null (all of Phase 1). Once
                WalkAroundScreen uploads to R2, the DMS public detail
                endpoint populates walkaround_url and this slot activates
                automatically without a code change. */}
            {vehicle.walkaroundUrl && (
              <VDPWalkaround
                walkaroundUrl={vehicle.walkaroundUrl}
                posterUrl={vehicle.walkaroundPosterUrl ?? vehicle.images?.[0]}
                vehicleLabel={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
              />
            )}

            {/* Vehicle-specific FAQ — emits FAQPage JSON-LD for rich-result
                eligibility in SERPs. Generated dynamically from the
                vehicle's specs + warranty overlay. */}
            <div className="mt-8">
              <VDPFAQ vehicle={vehicle} />
            </div>

            {/* Customer reviews — live data from Google Places API, with
                Jordan-curated fallback when the API key isn't set. Server-
                fetched at build time; refreshes on every Cloudflare deploy. */}
            <div className="mt-8">
              <VDPReviews />
            </div>
          </div>

        </div>

        {/* Mobile sticky CTA bar — Call + Text + Calculate */}
        <div className="fixed bottom-0 left-0 right-0 lg:hidden bg-white border-t border-brand-gray-200 p-3 flex gap-2 z-40">
          <TrackedPhoneLink
            location="vdp_sticky_bottom"
            href={`tel:${SITE_CONFIG.phoneRaw}`}
            className="flex-1 flex items-center justify-center gap-1.5 bg-brand-green text-white py-3.5 text-[12px] font-bold uppercase tracking-[0.05em]"
            aria-label="Call us"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
              />
            </svg>
            <T path={["vdpChrome", "call"]} />
          </TrackedPhoneLink>
          <VDPTextUsLink
            vin={vehicle.vin}
            defaultPhone={textPhoneDefault}
            bodyText={textBodyRaw}
            location="vdp_sticky_bottom"
            className="flex-1 flex items-center justify-center gap-1.5 bg-brand-red text-white py-3.5 text-[12px] font-bold uppercase tracking-[0.05em]"
            ariaLabel="Text us"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
              <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
            </svg>
            <T path={["vdpChrome", "textUs"]} />
          </VDPTextUsLink>
          {/* Payment calculator is a financing tool for a car you can buy —
              hidden once sold; Call + Text keep full-width in its place. */}
          {!isSold && (
            <MobileCalculatorButton
              vehiclePrice={vehicle.price}
              vehicleSlug={vehicle.slug}
              vehicleLabel={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
              vehicleVin={vehicle.vin}
              vehicleStock={vehicle.stockNumber}
            />
          )}
        </div>

        {/* Similar Vehicles — client component backed by CF KV via useInventory().
            Immune to Railway build-time hibernation because it reads from KV,
            not from the FastAPI backend. Renders nothing while loading or when
            no matches exist. */}
        <SimilarVehiclesCarousel
          currentId={vehicle.id}
          make={vehicle.make}
          bodyStyle={vehicle.bodyStyle ?? ""}
          transmission={vehicle.transmission}
          transmissionType={vehicle.transmissionType}
        />
      </article>
    </>
  );
}
