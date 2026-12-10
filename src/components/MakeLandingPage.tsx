import Link from "next/link";
import type { MakeLandingContent } from "@/data/makeLandings";
import MakeLandingInventory from "@/components/MakeLandingInventory";
import { TrackedPhoneLink } from "@/components/TrackedLink";
import { BreadcrumbSchema, ItemListSchema } from "@/components/StructuredData";
import { sampleInventory } from "@/data/inventory";
import { MODEL_LANDINGS } from "@/data/modelLandings";
import SiteBreadcrumb from "@/components/SiteBreadcrumb";
import T from "@/components/T";

interface MakeLandingPageProps {
  content: MakeLandingContent;
}

/**
 * Shared renderer for make-specific + body-style landing pages.
 *
 * Each landing (/inventory/used-subaru, /inventory/used-suvs, etc.) is
 * a static folder with a thin page.tsx that imports this component and
 * passes the matching MAKE_LANDINGS entry. This sidesteps Next.js's
 * dynamic-route disambiguation issues when two dynamic segments share
 * the same parent folder.
 */
export default function MakeLandingPage({ content }: MakeLandingPageProps) {
  const filterType = content.filterType ?? "make";
  const filterValue = (content.filterValue ?? content.make).toLowerCase();
  const pluralNoun = content.pluralNoun ?? `${content.make}s`;
  const isBodyStyle = filterType === "bodyStyle";

  // E6: build-time filtered list for structured data — the SAME filter
  // MakeLandingInventory applies client-side, so the ItemList matches
  // the cards baked into the page HTML.
  const schemaVehicles = sampleInventory.filter((v) => {
    if (v.status !== "available") return false;
    if (isBodyStyle) return v.bodyStyle.toLowerCase() === filterValue;
    return v.make.toLowerCase() === filterValue;
  });

  return (
    <>
      {/* E6: listing-hub structured data for this landing page. */}
      <ItemListSchema
        name={`Used ${isBodyStyle ? pluralNoun : content.make} for Sale in Villa Park, IL`}
        vehicles={schemaVehicles}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "https://www.loveautogroup.net/" },
          { name: "Inventory", url: "https://www.loveautogroup.net/inventory/" },
          {
            name: isBodyStyle ? `Used ${pluralNoun}` : `Used ${content.make}`,
            url: `https://www.loveautogroup.net/inventory/used-${content.slug}/`,
          },
        ]}
      />

      {/* Breadcrumb */}
      <SiteBreadcrumb
        includeInventory
        trail={[{ label: isBodyStyle ? `Used ${pluralNoun}` : `Used ${content.make}` }]}
      />

      {/* Hero */}
      <section className="bg-brand-navy text-white py-12 md:py-16 border-b border-white/[.14]">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="font-heading font-extrabold leading-[0.98] text-[clamp(1.9rem,5vw,3.5rem)]">
            {isBodyStyle ? `Used ${pluralNoun}` : `Used ${content.make}`} for Sale in
            <span className="block text-brand-red mt-2">Villa Park, IL</span>
          </h1>
          <p className="mt-4 text-lg md:text-xl text-ink-300 max-w-3xl">
            {content.hero}
          </p>
        </div>
      </section>

      {/* Live inventory */}
      <MakeLandingInventory
        filterType={filterType}
        filterValue={filterValue}
        pluralNoun={pluralNoun}
        make={content.make}
      />

      {/* Editorial content */}
      <article className="max-w-4xl mx-auto px-4 pb-16">
        <p className="text-lg text-brand-gray-700 leading-relaxed mb-10">{content.intro}</p>

        {content.sections.map((section, i) => (
          <section key={i} className="mb-10">
            <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">{section.heading}</h2>
            {section.body.map((paragraph, j) => (
              <p key={j} className="text-brand-gray-700 leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        <section className="mb-10 bg-ink-100 p-6 border border-ink-200">
          <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">
            {isBodyStyle ? (
              <>{pluralNoun} <T path={["makeLandingChrome", "specializeInBodyStyle"]} /></>
            ) : (
              <>{content.make} <T path={["makeLandingChrome", "specializeIn"]} /></>
            )}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.models.map((model) => {
              // A model with its own page (/used/subaru-forester/ etc.) links
              // there. Anna's Subaru finding: the model pages had almost no
              // links pointing at them, so Google had little reason to rank them.
              const landing = isBodyStyle
                ? undefined
                : MODEL_LANDINGS.find(
                    (x) =>
                      x.make.toLowerCase() === content.make.toLowerCase() &&
                      x.modelMatch.test(model.name),
                  );
              return (
                <div key={model.name} className="flex gap-3">
                  <span className="font-bold text-brand-red text-lg shrink-0">›</span>
                  <div>
                    {landing ? (
                      <Link
                        href={`/used/${landing.slug}/`}
                        className="font-semibold text-brand-red hover:underline"
                      >
                        Used {landing.make} {landing.model}
                      </Link>
                    ) : (
                      <p className="font-semibold text-brand-gray-900">{model.name}</p>
                    )}
                    <p className="text-sm text-brand-gray-600">{model.pitch}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-brand-navy text-white p-8 text-center">
          <h2 className="font-heading font-extrabold text-2xl mb-2"><T path={["makeLandingChrome", "ctaHeading"]} /></h2>
          <p className="text-ink-300 mb-6">
            <T
              path={["makeLandingChrome", "ctaBody"]}
              replace={{
                "{thing}": isBodyStyle
                  ? { path: ["makeLandingChrome", "vehicleGeneric"] }
                  : content.make,
              }}
            />
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/inventory"
              className="inline-flex items-center bg-brand-red hover:bg-brand-red-dark text-white px-6 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em]"
            >
              <T path={["makeLandingChrome", "browseFullInventory"]} />
            </Link>
            <TrackedPhoneLink
              location="make_landing_cta"
              href="tel:6303593643"
              className="inline-flex items-center border border-white/35 hover:border-white hover:bg-white/[.06] text-white px-6 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em]"
            >
              <T
                path={["makeLandingChrome", "callPhone"]}
                replace={{ "{phone}": "(630) 359-3643" }}
              />
            </TrackedPhoneLink>
          </div>
        </section>
      </article>
    </>
  );
}

/**
 * Helper: generate Next.js Metadata from a MakeLandingContent entry.
 * Each static page.tsx calls this instead of duplicating the metadata.
 */
export function makeLandingMetadata(content: MakeLandingContent) {
  const url = `https://www.loveautogroup.net/inventory/used-${content.slug}`;
  return {
    title: content.title,
    description: content.description,
    alternates: { canonical: url },
    openGraph: {
      title: content.title,
      description: content.description,
      url,
      type: "website" as const,
      siteName: "Love Auto Group",
    },
  };
}
