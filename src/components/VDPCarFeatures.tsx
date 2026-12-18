"use client";

/**
 * The car's own feature list, in the VDP right column.
 *
 * Owner, 2026-09-15: "Lets erase our recon checklist from all ads on the
 * website. Instead lets place a list of features of the car." The checklist it
 * replaced was the same nine lines on every vehicle.
 *
 * The list is `vehicle.features` as Railway publishes it
 * (vehicle_facts.public_features): features typed on the record, equipment
 * read off this car and confirmed Yes, and factory-standard decode items. Never
 * an optional item or a recon line, because every line is an advertising claim.
 *
 * A car with nothing on record shows NO card. A generic list in its place is
 * exactly what this replaced.
 *
 * Grouped (Safety, Technology, Comfort, Convenience, Outside, Performance)
 * instead of one long list (owner, 2026-12-18). Same grouping as the Features
 * tab: src/lib/featureGroups.ts.
 */

import { useLanguage } from "@/context/LanguageContext";
import { groupFeatures } from "@/lib/featureGroups";
import { GROUP_LABEL } from "./VDPFeaturesGrouped";

export default function VDPCarFeatures({ features }: { features: string[] }) {
  const { t } = useLanguage();
  const items = (features ?? []).filter((f) => typeof f === "string" && f.trim());
  if (items.length === 0) return null;
  const groups = groupFeatures(items);

  return (
    <section
      className="bg-white border border-ink-200 p-5"
      aria-labelledby="car-features-heading"
    >
      <div className="mb-4">
        <h2
          id="car-features-heading"
          className="text-sm font-bold text-brand-gray-900 uppercase tracking-wide"
        >
          {t.vdp.carFeaturesTitle}
        </h2>
        <p className="text-xs text-brand-gray-500 mt-0.5">{t.vdp.carFeaturesSub}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        {groups.map(({ key, items: groupItems }) => (
          <div key={key}>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-brand-gray-500 mb-1.5">
              {t.vdp[GROUP_LABEL[key]]}
            </h3>
            <ul className="space-y-1.5" role="list">
              {groupItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-brand-gray-700">
                  <svg
                    className="shrink-0 mt-0.5 w-4 h-4 text-brand-red"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2.5}
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
