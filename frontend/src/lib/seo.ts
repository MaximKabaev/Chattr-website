import type { Metadata } from "next";
import { defaultLocale, locales, localizedPath, type Locale } from "@/i18n/config";
import { POST_SLUGS, postPath } from "@/lib/blog";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://chattr-app.com";

/**
 * Public routes that should be crawled and listed in the sitemap.
 */
export function indexablePaths(): string[] {
  return [
    "/",
    "/pricing",
    "/download",
    "/download/windows",
    "/download/macos",
    "/blog",
    ...POST_SLUGS.map(postPath),
    "/privacy",
    "/terms",
    "/refund",
    "/support",
    "/data-deletion",
  ];
}

export function absoluteUrl(locale: Locale, path: string): string {
  return `${SITE_URL}${localizedPath(locale, path)}`;
}

/**
 * Canonical + hreflang for a page. Every locale variant points at the same
 * canonical set, so Google and Yandex treat /privacy and /en/privacy as one
 * page in two languages rather than duplicates.
 */
export function alternatesFor(locale: Locale, path: string): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = absoluteUrl(l, path);
  languages["x-default"] = absoluteUrl(defaultLocale, path);

  return { canonical: absoluteUrl(locale, path), languages };
}

/** Pages that carry per-user or transactional state must stay out of the index. */
export const NO_INDEX: Metadata["robots"] = {
  index: false,
  follow: true,
};
