"use client";

/**
 * CarGurus deal rating next to the price on the car page (owner, 2026-12-21:
 * "add the badge that is similar to my friends site").
 *
 * The CarGurus SDK (loaded in layout.tsx) fills the data-cg-vin span with its
 * own STYLE1 badge image. This component leaves that span to the SDK and only
 * adds a line beside it once the badge has arrived:
 *
 *   [Good Deal badge]  $925 below market · Price rating by CarGurus
 *                      [green ▼ ── yellow ── red bar]
 *
 * Every figure comes from the badge CarGurus itself returned (its title reads
 * "Good Deal: $925 below CarGurus Instant Market Value of $7,775"). Nothing is
 * estimated here. When CarGurus gives no rating, or the price sits above its
 * market value, the extra line stays hidden and the page looks as before.
 *
 * The badge span is rendered only after hydration. The SDK scans the page
 * every second, so a server-rendered span could be filled before React
 * hydrates it, and React would throw a hydration mismatch and rebuild the tree.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLanguage } from "@/context/LanguageContext";

export interface CarGurusRating {
  /** "$925" as CarGurus wrote it. */
  amount: string;
  /** Marker position along the bar, 0 (far left, great) to 100 (far right). */
  markerPercent: number;
}

const money = (s: string) => Number(s.replace(/[$,]/g, ""));

/** Reads the CarGurus badge title. Returns null unless it says "below". */
export function parseCarGurusTitle(title: string): CarGurusRating | null {
  const m = title.match(/(\$[\d,]+(?:\.\d+)?)\s+below\s+CarGurus Instant Market Value of\s+(\$[\d,]+(?:\.\d+)?)/i);
  if (!m) return null;
  const below = money(m[1]);
  const imv = money(m[2]);
  if (!(below > 0) || !(imv > 0)) return null;
  const ratio = (imv - below) / imv;
  // Same scale as VDPMarketPrice: 70% of market = left edge, 130% = right edge.
  const markerPercent = Math.max(4, Math.min(96, ((ratio - 0.7) / 0.6) * 100));
  return { amount: m[1], markerPercent };
}

function readBadge(el: HTMLElement): CarGurusRating | null {
  const titled = el.querySelector("[title]")?.getAttribute("title") ?? "";
  const alt = el.querySelector("img[alt]")?.getAttribute("alt") ?? "";
  return parseCarGurusTitle(titled) ?? parseCarGurusTitle(alt);
}

const noopSubscribe = () => () => {};

export default function CarGurusDealRating({ vin, price }: { vin: string; price: number }) {
  const { t } = useLanguage();
  // false on the server and during hydration, true once mounted.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const [rating, setRating] = useState<CarGurusRating | null>(null);

  useEffect(() => {
    const el = badgeRef.current;
    if (!el) return;
    const update = () => setRating(readBadge(el));
    // The SDK may have filled the span before this ran; check once, then watch.
    const frame = requestAnimationFrame(update);
    const observer = new MutationObserver(update);
    observer.observe(el, { childList: true, subtree: true, attributes: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [vin, price, mounted]);

  if (!mounted) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
      {/* Filled by the CarGurus SDK; React renders no children here. */}
      <span
        ref={badgeRef}
        data-cg-vin={vin}
        data-cg-price={String(Math.round(price))}
        className="block empty:hidden [&_img]:inline-block [&_img]:max-w-full"
      />
      {rating && (
        <div className="min-w-0">
          <p className="text-xs text-brand-gray-500 leading-snug">
            {t.marketPrice.belowMarket.replace("{amount}", rating.amount)}
            {" · "}
            {t.marketPrice.ratedBy}{" "}
            <span className="font-semibold text-brand-gray-700">CarGurus</span>
          </p>
          <div className="relative mt-1 w-36 pt-1.5" aria-hidden="true">
            <div
              className="absolute top-0 -translate-x-1/2 w-0 h-0 border-x-[5px] border-x-transparent border-t-[6px] border-t-green-700"
              style={{ left: `${rating.markerPercent}%` }}
            />
            <div className="h-1.5 rounded-full bg-gradient-to-r from-green-500 via-yellow-400 to-red-500" />
          </div>
        </div>
      )}
    </div>
  );
}
