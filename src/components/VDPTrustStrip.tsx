"use client";

/**
 * Trust strip — displayed on the VDP, homepage, and inventory page.
 *
 * Two credibility pillars for Love Auto Group:
 *   1. Free CARFAX on All Vehicles (Carefully Selected dropped, owner 2026-12-08)
 *   2. No Hidden Fees · All Credit Welcome · Same-Day Title & Plates
 *
 * The middle pillar, "Family-Owned Independent Dealer · Over a Decade in
 * Villa Park", was removed on the owner's word (2026-10-31). Its second half
 * was also wrong: the Villa Park store opened in 2018. Do not bring it back.
 *
 * The CARFAX line is a claim about ONE specific car when this strip sits
 * on a VDP (the only call site with a `vehicle` in context) — same
 * false-advertising shape as the badge/button/FAQ: a car whose CARFAX link
 * is not confirmed live must not carry it either. Pass `vehicle` from the
 * VDP; homepage and the inventory grid render with no vehicle (there's no
 * single car to be wrong about there), so the line is worded to hold true
 * as a general statement of the dealership's practice rather than a claim
 * about every car's live link (2026-09-16 — see shared/carfaxVisibility.ts;
 * "Free CARFAX Included" used to render unconditionally here too).
 *
 * Redesign 2026-09: was a red-gradient rounded bar with an icon-in-a-circle
 * per item — exactly the "AI landing page" tell Bob's concept calls out.
 * Now a single flat black uppercase text bar, items separated by a thin
 * vertical rule, no icons, no gradient, no radius — the "trust ticker"
 * pattern from homepage.html reused for real content on three pages.
 */

import { useLanguage } from "@/context/LanguageContext";
import { useResolveOverlay } from "@/data/useMerchandising";

interface VDPTrustStripProps {
  vehicle?: {
    vin: string;
    daysOnLot: number;
    status: "available" | "sale-pending" | "sold" | "coming-soon";
    recentlyReduced?: boolean;
  };
}

export default function VDPTrustStrip({ vehicle }: VDPTrustStripProps = {}) {
  const { t } = useLanguage();
  // Hooks can't be called conditionally — always call it, feed it an inert
  // VIN when there's no vehicle, and ignore the result in that case.
  const overlay = useResolveOverlay(
    vehicle?.vin ?? "",
    vehicle?.daysOnLot ?? 0,
    vehicle?.status ?? "available",
    vehicle?.recentlyReduced ?? false
  );
  const carfaxOk = !vehicle || overlay.carfax === true;

  // Owner, 2026-12-08: four statements, much bigger; "Carefully Selected"
  // dropped and the CARFAX line reads "on All Vehicles". Split into two groups
  // so a narrow screen breaks the line between groups, never mid-statement.
  // During the Christmas theme (html.xmas) a gold star replaces the thin rule.
  const items = [
    ...(carfaxOk ? [t.vdpTrustStrip.inspectedSuffix] : []),
    t.vdpTrustStrip.noFees,
    ...t.vdpTrustStrip.noFeesSuffix.split("·").map((s) => s.trim()).filter(Boolean),
  ];
  const half = Math.ceil(items.length / 2);
  const groups = [items.slice(0, half), items.slice(half)].filter((g) => g.length);
  const sep = (key: string, mid = false) => (
    <span key={key} className={`lag-trust-sep${mid ? " lag-trust-mid" : ""}`} aria-hidden="true">
      <span className="lag-trust-rule" />
      <svg className="lag-trust-star" viewBox="-12 -12 24 24">
        <path d="M0 -11 L3.2 -3.6 L11 -3.4 L4.9 1.6 L6.9 9.4 L0 5 L-6.9 9.4 L-4.9 1.6 L-11 -3.4 L-3.2 -3.6 Z" fill="#f2b705" stroke="#b07a06" strokeWidth="1" strokeLinejoin="round" />
        <path d="M0 -11 L3.2 -3.6 L0 0 Z M11 -3.4 L4.9 1.6 L0 0 Z M6.9 9.4 L0 5 L0 0 Z M-6.9 9.4 L-4.9 1.6 L0 0 Z M-11 -3.4 L-3.2 -3.6 L0 0 Z" fill="#ffe27a" />
      </svg>
    </span>
  );

  return (
    <section aria-label="Love Auto Group trust pillars" className="lag-trust bg-brand-navy mb-4">
      <div className="max-w-7xl mx-auto px-4">
        <div className="lag-trust-row">
          {groups.map((g, gi) => (
            <span key={`g${gi}`} className="contents">
              {gi > 0 && sep("mid", true)}
              <span className="lag-trust-group">
                {g.map((item, ii) => (
                  <span key={item} className="contents">
                    {ii > 0 && sep(`s${gi}-${ii}`)}
                    <span className="lag-trust-item">{item}</span>
                  </span>
                ))}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
