/**
 * Homepage review wall — dark navy section with individual Google review cards.
 *
 * Async Server Component: fetches up to 5 reviews from the Places API at
 * build time (static export). Falls back gracefully to a rating-only badge
 * if no reviews come back from the API.
 *
 * Replaces the old GoogleReviewsBadge "full" variant on the homepage.
 */

import XmasDeco from "@/components/xmas/XmasDeco";
import { REAL_GOOGLE_REVIEWS } from "@/data/realGoogleReviews";
import { getGoogleReviews } from "@/lib/google-reviews";
import { SITE_CONFIG } from "@/lib/constants";
import HomepageReviewCards from "@/components/HomepageReviewCards";
import { GoogleLogo, Stars, initials } from "@/components/reviewWallParts";

/** Real Google reviews, used only when the Places API is unreachable. */
const FALLBACK_REVIEWS = REAL_GOOGLE_REVIEWS.slice(0, 3);

export default async function HomepageReviewWall() {
  const data = await getGoogleReviews();
  const reviews = data.reviews.length > 0 ? data.reviews : FALLBACK_REVIEWS;
  const reviewUrl = SITE_CONFIG.reviews.google.readUrl;

  return (
    <section
      className="lag-reviews bg-brand-navy py-16"
      aria-labelledby="reviews-wall-heading"
    >
      <XmasDeco kind="strand" className="xm-row" opts={{ swags: 7, sag: 16, size: 0.8, spacing: 52, offset: 2 }} />
      <div className="max-w-7xl mx-auto px-4">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-3">
            <GoogleLogo />
            <span className="text-white/60 text-sm font-medium uppercase tracking-widest">
              Google Reviews
            </span>
          </div>
          <h2
            id="reviews-wall-heading"
            className="font-heading font-extrabold text-3xl md:text-4xl text-white"
          >
            {data.rating.toFixed(1)} Stars
          </h2>
          <p className="text-brand-gray-300 mt-1">
            {data.reviewCount}+ verified Google reviews
          </p>
          <Stars rating={data.rating} size="md" />
        </div>

        {/* Review cards: the reviews the owner picked in the DMS (Website >
            Reviews on the site), else live from the Places API, else the
            curated real ones. HomepageReviewCards swaps in his picks. */}
        <HomepageReviewCards initial={reviews} />

        {/* CTA row — read reviews + leave a review */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {/* Read all reviews */}
          <a
            href={reviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 bg-white hover:bg-brand-gray-100 text-brand-navy px-6 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em] transition-colors"
          >
            <GoogleLogo />
            Read all {data.reviewCount}+ reviews on Google
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>

          {/* Leave a Review — Shapo-style widget card */}
          <div className="bg-white border border-ink-200 px-5 py-4 flex flex-col items-center gap-2 min-w-[220px]">
            {/* Header */}
            <div className="flex items-center gap-1.5">
              <GoogleLogo />
              <span className="text-brand-navy font-bold text-sm tracking-wide">Reviews</span>
            </div>
            {/* Stars + rating (uses yellow/gray fill — legible on white card) */}
            <div className="flex flex-col items-center gap-0.5">
              <div className="flex items-center gap-0.5" aria-label={`${data.rating.toFixed(1)} out of 5 stars`}>
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className={`w-5 h-5 ${i < Math.floor(data.rating) ? "text-yellow-400" : "text-gray-200"}`} fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-brand-navy text-xs font-semibold">
                {data.rating.toFixed(1)} rating from {data.reviewCount}+ reviews
              </p>
            </div>
            {/* Reviewer avatar row */}
            <div className="flex items-center -space-x-2">
              {reviews.slice(0, 4).map((r, i) => (
                r.authorPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={r.authorPhoto}
                    alt=""
                    className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div
                    key={i}
                    className="w-7 h-7 rounded-full border-2 border-white bg-brand-red flex items-center justify-center text-white text-[9px] font-bold"
                    aria-hidden="true"
                  >
                    {initials(r.author)}
                  </div>
                )
              ))}
              {data.reviewCount > 4 && (
                <div className="w-7 h-7 rounded-full border-2 border-white bg-brand-gray-200 flex items-center justify-center text-brand-navy text-[9px] font-bold">
                  +{data.reviewCount - 4}
                </div>
              )}
            </div>
            {/* CTA button */}
            <a
              href={SITE_CONFIG.reviews.google.writeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 w-full inline-flex items-center justify-center gap-1.5 bg-[#1A73E8] hover:bg-[#1557B0] text-white text-[12px] font-bold uppercase tracking-[0.06em] px-4 py-2.5 transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white flex-shrink-0" aria-hidden="true">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>
              </svg>
              Leave a Review
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
