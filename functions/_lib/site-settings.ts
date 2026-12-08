/**
 * The public projection of the DMS website settings (KV "site:v1"), used by
 * functions/api/site-settings.ts. Kept here so the test can import it.
 */

const str = (v: unknown, max: number): string | null =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const ms = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Allowlist projection: only display fields leave, never who saved it or review ids. */
export function toPublicSiteSettings(raw: unknown, now = Date.now()) {
  const c = (raw ?? {}) as Record<string, unknown>;

  const t = (c.theme ?? null) as Record<string, unknown> | null;
  const theme =
    t && t.name === "christmas" && (t.mode === "auto" || t.mode === "on" || t.mode === "off")
      ? { name: "christmas" as const, mode: t.mode, startAt: ms(t.startAt), endAt: ms(t.endAt) }
      : null;

  const n = (c.notice ?? null) as Record<string, unknown> | null;
  const noticeText = n ? str(n.text, 200) : null;
  const noticeEnd = n ? ms(n.endAt) : null;
  const notice =
    noticeText && noticeEnd && noticeEnd > now ? { text: noticeText, textEs: n ? str(n.textEs, 200) : null, endAt: noticeEnd } : null;

  const list = Array.isArray(c.reviews) ? (c.reviews as Array<Record<string, unknown>>) : null;
  const reviews = list
    ? list
        .map((r) => ({
          author: str(r.author, 80) ?? "",
          rating: typeof r.rating === "number" ? Math.max(1, Math.min(5, Math.round(r.rating))) : 5,
          text: str(r.text, 2000) ?? "",
          date: str(r.date, 40),
        }))
        .filter((r) => r.author && r.text)
        .slice(0, 12)
    : null;

  return { theme, notice, reviews: reviews && reviews.length ? reviews : null };
}
