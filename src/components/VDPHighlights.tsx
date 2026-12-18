/**
 * The car page's own badge row (owner-approved Specs & Listing tab, 2026-12-18):
 * every badge the owner ticks for this car's page, separate from the hero
 * photo's pills (which are baked into the picture and capped). Each one is
 * re-checked against the car's record on Railway (listing_specs.py) before it
 * reaches the feed, and the feed sends none for a pending or sold car.
 * Renders nothing when the list is empty. Not on the photo, so the baked hero
 * and its HTML replica (badges/) are untouched.
 */
export default function VDPHighlights({ badges }: { badges?: string[] | null }) {
  const list = (badges ?? []).filter((b) => typeof b === "string" && b.trim());
  if (!list.length) return null;
  return (
    <section aria-labelledby="vdp-highlights-heading" className="mt-4 lg:mt-6">
      <h2 id="vdp-highlights-heading" className="sr-only">Highlights</h2>
      <ul className="flex flex-wrap gap-2">
        {list.map((b) => (
          <li key={b} className="rounded-full border border-ink-200 bg-white px-3 py-1 text-sm font-medium text-brand-gray-900">
            {b}
          </li>
        ))}
      </ul>
    </section>
  );
}
