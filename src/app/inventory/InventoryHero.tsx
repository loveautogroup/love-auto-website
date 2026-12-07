"use client";

import { useLanguage } from "@/context/LanguageContext";
import { GoogleReviewsLockup } from "@/components/badges/DealerCluster";
import { SITE_CONFIG } from "@/lib/constants";
import { useReviews } from "@/context/ReviewsContext";
import XmasDeco from "@/components/xmas/XmasDeco";

export default function InventoryHero() {
  const googleReviews = useReviews();
  const { t } = useLanguage();
  const inv = t.inventory;
  return (
    <section className="lag-invhero bg-brand-navy text-white py-10">
      {/* Christmas 2026 (mock 3, inventory page): red field, far pines, snow. */}
      <XmasDeco kind="pines" className="xm-inv-pines" opts={{ color: "#a51a1a", snowColor: "#c96f6f", count: 24, seed: 31, minH: 0.4, maxH: 1 }} />
      <XmasDeco kind="snow" className="xm-hero-snow" opts={{ density: 0.6, maxR: 3.2, speed: 1, bokeh: 3, wind: 0.4 }} />
      <XmasDeco kind="drift" className="xm-hero-drift" opts={{ height: 90, front: "#f6f9fc", back: "#d9e4ee", seed: 14, lumps: 7, rise: 0.45, backRise: 0.8 }} />
      <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">{inv.heading}</h1>
          <p className="mt-2 text-brand-gray-300">{inv.subheading}</p>
        </div>
        <GoogleReviewsLockup
          rating={googleReviews.rating}
          reviewCount={googleReviews.reviewCount}
          reviewsUrl={SITE_CONFIG.reviews.google.readUrl}
        />
      </div>
    </section>
  );
}
