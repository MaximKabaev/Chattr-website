/**
 * Blog posts. Like the comparison pages, the slug is the same in every locale
 * and the copy lives in the i18n dictionaries, so a post can never exist in
 * Russian but silently 404 its English translation.
 */
export const POST_SLUGS = [
  "how-to-choose-private-messenger",
  "messenger-blocked-what-to-do",
  "messaging-metadata-explained",
  "what-end-to-end-encryption-protects",
] as const;

export type PostSlug = (typeof POST_SLUGS)[number];

/** Publication dates, ISO. Used for ordering, display and Article JSON-LD. */
const PUBLISHED: Record<PostSlug, string> = {
  "how-to-choose-private-messenger": "2026-08-12",
  "messenger-blocked-what-to-do": "2026-07-28",
  "messaging-metadata-explained": "2026-07-09",
  "what-end-to-end-encryption-protects": "2026-06-18",
};

/** Machine-readable ISO date, for <time dateTime> and Article JSON-LD. */
export function publishedAt(slug: PostSlug): string {
  return PUBLISHED[slug];
}

export function postPath(slug: PostSlug): string {
  return `/blog/${slug}`;
}

export function isPostSlug(value: string): value is PostSlug {
  return (POST_SLUGS as readonly string[]).includes(value);
}

/** Newest first. */
export function orderedSlugs(): PostSlug[] {
  return [...POST_SLUGS].sort((a, b) => PUBLISHED[b].localeCompare(PUBLISHED[a]));
}

/** The two most recent posts other than `slug`, for the "read next" block. */
export function relatedSlugs(slug: PostSlug, limit = 2): PostSlug[] {
  return orderedSlugs()
    .filter((s) => s !== slug)
    .slice(0, limit);
}

/**
 * Noon UTC rather than midnight: an ISO date string parses as UTC midnight, so
 * formatting it in a negative-offset timezone would render the previous day.
 */
export function formatDate(slug: PostSlug, locale: string): string {
  const date = new Date(`${PUBLISHED[slug]}T12:00:00Z`);
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
