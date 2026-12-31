/**
 * Cache policy for the release feeds (latest.json / latest*.yml).
 *
 * Pages re-read them at most once a minute, so a new release shows up on the
 * download page within about a minute of being published. The download
 * redirector (/api/download/[platform]) passes `fresh` and always reads the
 * current feed, so the button never hands out the previous file.
 */
export function feedFetchOptions(fresh = false): RequestInit & { next?: { revalidate: number } } {
  return fresh ? { cache: "no-store" } : { next: { revalidate: 60 } };
}
