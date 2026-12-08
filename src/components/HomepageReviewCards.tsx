"use client";

/**
 * The review cards on the homepage wall. The page is built with `initial`
 * (Places API reviews, or the curated real ones). When the owner has picked
 * reviews in the DMS (Website > Reviews on the site, 2026-12-08) those show
 * instead, in his order. They are real Google reviews copied word for word by
 * the DMS: nothing here writes or edits a review.
 */

import { useSiteSettings } from "@/lib/useSiteSettings";
import type { GoogleReviewSnippet } from "@/lib/google-reviews";
import type { SiteReview } from "@/lib/siteSettings";
import { Stars, initials, truncate } from "@/components/reviewWallParts";

function ago(iso: string | null): string {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const days = Math.max(0, Math.floor((Date.now() - t) / 86_400_000));
  if (days < 1) return "today";
  if (days < 7) return days === 1 ? "a day ago" : `${days} days ago`;
  if (days < 30) return Math.floor(days / 7) === 1 ? "a week ago" : `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return Math.floor(days / 30) <= 1 ? "a month ago" : `${Math.floor(days / 30)} months ago`;
  return Math.floor(days / 365) === 1 ? "a year ago" : `${Math.floor(days / 365)} years ago`;
}

const fromPick = (r: SiteReview): GoogleReviewSnippet => ({
  author: r.author,
  rating: r.rating,
  text: r.text,
  relativeTime: ago(r.date),
});

export default function HomepageReviewCards({ initial }: { initial: GoogleReviewSnippet[] }) {
  const settings = useSiteSettings();
  const picks = settings?.reviews?.filter((r) => r.author && r.text) ?? [];
  const reviews = picks.length > 0 ? picks.map(fromPick) : initial;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
      {reviews.map((review, i) => (
        <article
          key={`${review.author}-${i}`}
          className="bg-white/[.06] border border-white/[.14] hover:border-brand-red transition-colors p-5 flex flex-col gap-3"
        >
          {/* Author + stars */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Avatar — photo if available, else initials */}
              {review.authorPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={review.authorPhoto}
                  alt=""
                  className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                  loading="lazy"
                />
              ) : (
                <div
                  className="w-9 h-9 rounded-full bg-brand-red flex items-center justify-center flex-shrink-0 text-white text-xs font-bold"
                  aria-hidden="true"
                >
                  {initials(review.author)}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-white font-semibold text-sm truncate">{review.author}</p>
                <p className="text-white/40 text-xs">{review.relativeTime}</p>
              </div>
            </div>
            <Stars rating={review.rating} />
          </div>

          {/* Review text */}
          <p className="text-white/75 text-sm leading-relaxed flex-1">&ldquo;{truncate(review.text)}&rdquo;</p>
        </article>
      ))}
    </div>
  );
}
