import type { Metadata } from "next";
import Link from "next/link";
import styles from "./blog.module.css";
import { getDictionary } from "@/i18n/dictionaries";
import { defaultLocale, isLocale, localizedPath } from "@/i18n/config";
import { alternatesFor } from "@/lib/seo";
import { formatDate, orderedSlugs, postPath, publishedAt } from "@/lib/blog";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const resolved = isLocale(locale) ? locale : defaultLocale;
  const t = getDictionary(resolved).blog;
  return {
    title: t.indexMetaTitle,
    description: t.indexMetaDescription,
    alternates: alternatesFor(resolved, "/blog"),
  };
}

export default async function BlogIndexPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;
  const dict = getDictionary(locale);
  const t = dict.blog;

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <Link href={localizedPath(locale, "/")} className={styles.backLink}>
          &larr; {dict.common.backHome}
        </Link>

        <header className={styles.hero}>
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowDot} />
            {t.eyebrow}
          </span>
          <h1 className={styles.title}>
            {t.indexTitle} <span className={styles.titleAccent}>{t.indexTitleAccent}</span>
          </h1>
          <p className={styles.intro}>{t.indexSubtitle}</p>
        </header>

        <div className={styles.postList}>
          {orderedSlugs().map((slug) => {
            const post = t.posts[slug];
            return (
              <Link
                key={slug}
                href={localizedPath(locale, postPath(slug))}
                className={styles.postCard}
              >
                <div className={styles.postMeta}>
                  <time dateTime={publishedAt(slug)}>
                    {formatDate(slug, locale)}
                  </time>
                  <span className={styles.metaDot}>&middot;</span>
                  <span>
                    {post.readingTime} {t.readingTimeSuffix}
                  </span>
                </div>
                <h2 className={styles.postCardTitle}>{post.title}</h2>
                <p className={styles.postCardExcerpt}>{post.excerpt}</p>
                <span className={styles.postCardCta}>{t.readMore} &rarr;</span>
              </Link>
            );
          })}
        </div>

        {/* The comparison pages answer the question people arrive with most
            often, so every blog reader gets a route to them. */}
        <Link href={localizedPath(locale, "/compare")} className={styles.compareCard}>
          <span className={styles.compareEyebrow}>{t.compareCardEyebrow}</span>
          <h2 className={styles.postCardTitle}>{t.compareCardTitle}</h2>
          <p className={styles.postCardExcerpt}>{t.compareCardDesc}</p>
          <span className={styles.postCardCta}>{t.compareCardCta} &rarr;</span>
        </Link>

        <p className={styles.disclaimer}>{t.disclaimer}</p>
      </main>
    </div>
  );
}
