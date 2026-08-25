import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "../blog.module.css";
import { getDictionary } from "@/i18n/dictionaries";
import { defaultLocale, isLocale, locales, localizedPath } from "@/i18n/config";
import { SITE_URL, absoluteUrl, alternatesFor } from "@/lib/seo";
import {
  POST_SLUGS,
  formatDate,
  isPostSlug,
  postPath,
  publishedAt,
  relatedSlugs,
} from "@/lib/blog";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => POST_SLUGS.map((slug) => ({ locale, slug })));
}

/** Stable anchor ids: section headings are translated, their positions are not. */
function sectionId(index: number): string {
  return `section-${index + 1}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = isLocale(locale) ? locale : defaultLocale;
  if (!isPostSlug(slug)) return {};

  const post = getDictionary(resolved).blog.posts[slug];
  return {
    title: post.metaTitle,
    description: post.metaDescription,
    alternates: alternatesFor(resolved, postPath(slug)),
    openGraph: {
      type: "article",
      title: post.metaTitle,
      description: post.metaDescription,
      url: absoluteUrl(resolved, postPath(slug)),
      publishedTime: publishedAt(slug),
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;
  if (!isPostSlug(slug)) notFound();

  const dict = getDictionary(locale);
  const t = dict.blog;
  const post = t.posts[slug];
  const pageUrl = absoluteUrl(locale, postPath(slug));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${pageUrl}#post`,
        headline: post.metaTitle,
        description: post.metaDescription,
        inLanguage: locale,
        mainEntityOfPage: pageUrl,
        datePublished: publishedAt(slug),
        dateModified: publishedAt(slug),
        author: { "@type": "Organization", name: "Chattr", url: SITE_URL },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        inLanguage: locale,
        mainEntity: post.faq.map((entry) => ({
          "@type": "Question",
          name: entry.q,
          acceptedAnswer: { "@type": "Answer", text: entry.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Chattr",
            item: absoluteUrl(locale, "/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: t.indexMetaTitle,
            item: absoluteUrl(locale, "/blog"),
          },
          { "@type": "ListItem", position: 3, name: post.metaTitle, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className={styles.main}>
        <Link href={localizedPath(locale, "/blog")} className={styles.backLink}>
          {t.backToBlog}
        </Link>

        <article>
          <header className={styles.hero}>
            <div className={styles.articleMeta}>
              <time dateTime={publishedAt(slug)}>{formatDate(slug, locale)}</time>
              <span className={styles.metaDot}>&middot;</span>
              <span>
                {post.readingTime} {t.readingTimeSuffix}
              </span>
            </div>
            <h1 className={styles.title}>{post.title}</h1>
            <p className={styles.lead}>{post.lead}</p>
          </header>

          <nav className={styles.toc} aria-label={t.tocTitle}>
            <h2 className={styles.tocTitle}>{t.tocTitle}</h2>
            <ol className={styles.tocList}>
              {post.sections.map((section, i) => (
                <li key={section.heading}>
                  <a href={`#${sectionId(i)}`} className={styles.tocLink}>
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {post.sections.map((section, i) => (
            <section key={section.heading} id={sectionId(i)} className={styles.section}>
              <h2 className={styles.sectionHeading}>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className={styles.paragraph}>
                  {paragraph}
                </p>
              ))}
              {section.bullets.length > 0 && (
                <ul className={styles.bullets}>
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <aside className={styles.takeaway}>
            <span className={styles.takeawayLabel}>{t.keyTakeawayLabel}</span>
            <p className={styles.takeawayText}>{post.keyTakeaway}</p>
          </aside>
        </article>

        <section className={styles.faqSection}>
          <h2 className={styles.faqHeading}>{t.faqTitle}</h2>
          <div className={styles.faqList}>
            {post.faq.map((entry) => (
              <details key={entry.q} className={styles.faqItem}>
                <summary className={styles.faqQuestion}>
                  <span>{entry.q}</span>
                  <svg
                    className={styles.faqChevron}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    width="18"
                    height="18"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </summary>
                <p className={styles.faqAnswer}>{entry.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.related}>
          <h2 className={styles.relatedHeading}>{t.relatedTitle}</h2>
          <div className={styles.relatedGrid}>
            {relatedSlugs(slug).map((other) => (
              <Link
                key={other}
                href={localizedPath(locale, postPath(other))}
                className={styles.relatedCard}
              >
                <h3 className={styles.relatedCardTitle}>{t.posts[other].title}</h3>
              </Link>
            ))}
          </div>
        </section>

        <Link href={localizedPath(locale, "/compare")} className={styles.compareCard}>
          <span className={styles.compareEyebrow}>{t.compareCardEyebrow}</span>
          <h2 className={styles.postCardTitle}>{t.compareCardTitle}</h2>
          <p className={styles.postCardExcerpt}>{t.compareCardDesc}</p>
          <span className={styles.postCardCta}>{t.compareCardCta} &rarr;</span>
        </Link>

        <section className={styles.cta}>
          <h2 className={styles.ctaTitle}>{t.ctaTitle}</h2>
          <p className={styles.ctaDesc}>{t.ctaDesc}</p>
          <Link href={localizedPath(locale, "/download")} className={styles.ctaButton}>
            {t.ctaButton}
          </Link>
        </section>

        <p className={styles.disclaimer}>{t.disclaimer}</p>
      </main>
    </div>
  );
}
