import { execFileSync } from "node:child_process";

/**
 * Real "last updated" date for a content page, read from git at build time
 * (date of the last commit that touched the file). Replaces the hard-coded
 * "Updated May 2026" that never moved.
 *
 * Build-time only (static export). If git history is unavailable, for example
 * a shallow clone with no history for the file, it falls back to the date
 * passed in, which should be the last date a human confirmed.
 */
export interface LastUpdated {
  /** YYYY-MM-DD */
  iso: string;
  /** "November 2026" */
  label: string;
  date: Date;
}

let shallowCache: boolean | undefined;

/**
 * Cloudflare Pages builds from a depth-1 clone. There, `git log -1 -- <file>`
 * answers with the one commit it has, so every file looks changed on the day
 * of the latest push (the sitemap showed both guides "changed" on 2026-12-10
 * when their last real change was 2026-12-07). Treat a shallow clone as "no
 * history" and use the fallback date instead.
 */
function isShallowClone(): boolean {
  if (shallowCache !== undefined) return shallowCache;
  try {
    shallowCache =
      execFileSync("git", ["rev-parse", "--is-shallow-repository"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 5000,
      }).trim() !== "false";
  } catch {
    shallowCache = true;
  }
  return shallowCache;
}

export function lastUpdated(repoRelativePath: string, fallbackIso: string): LastUpdated {
  let iso = fallbackIso;
  try {
    if (isShallowClone()) throw new Error("shallow clone: no per-file history");
    const out = execFileSync(
      "git",
      ["log", "-1", "--format=%cs", "--", repoRelativePath],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 }
    ).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) iso = out;
  } catch {
    /* keep fallback */
  }
  const date = new Date(`${iso}T00:00:00Z`);
  const label = date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return { iso, label, date };
}

export const GUIDE_PATHS = {
  subaru: "src/app/buying-guides/used-subaru-near-chicago/page.tsx",
  lexus: "src/app/buying-guides/used-lexus-dupage-county/page.tsx",
} as const;

/**
 * Last date the guide copy changed, used whenever git history is unavailable,
 * which includes every Cloudflare Pages build (depth-1 clone). Bump it in the
 * same commit as any real change to either guide's copy.
 */
export const GUIDE_FALLBACK_ISO = "2026-12-07";
