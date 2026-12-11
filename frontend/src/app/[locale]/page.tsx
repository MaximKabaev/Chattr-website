import Flight from "./_components/Flight";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";
import { getDictionary } from "@/i18n/dictionaries";
import { defaultLocale, isLocale, localizedPath } from "@/i18n/config";
import { SITE_URL, absoluteUrl, alternatesFor } from "@/lib/seo";

import {
  APP_STORE_URL,
  PLAY_STORE_URL,
  APPGALLERY_URL,
  AppleGlyph,
  PlayGlyph,
  AppGalleryGlyph,
} from "@/lib/stores";

function WindowsGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      width="18"
      height="18"
      aria-hidden="true"
    >
      <path d="M3 5.479l7.377-1.005.003 7.116-7.373.042L3 5.479zm7.374 6.929l.006 7.123-7.373-1.014v-6.165l7.367.056zm.895-8.065L21.05 3v8.584l-9.781.078V4.343zm9.783 8.221l-.002 8.546-9.781-1.38-.014-7.18 9.797.014z" />
    </svg>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;
  return { alternates: alternatesFor(locale, "/") };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const dict = getDictionary(locale);
  const t = dict.home;

  const macDownloadUrl = localizedPath(locale, "/download/macos");
  const windowsDownloadUrl = localizedPath(locale, "/download/windows");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Chattr",
        url: SITE_URL,
        logo: `${SITE_URL}/app-icon.png`,
        sameAs: [APP_STORE_URL, PLAY_STORE_URL, APPGALLERY_URL],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Chattr",
        url: absoluteUrl(locale, "/"),
        inLanguage: locale,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#app`,
        name: "Chattr",
        alternateName: ["Чаттр", "Chattr Messenger"],
        applicationCategory: "CommunicationApplication",
        applicationSubCategory: "Messaging",
        operatingSystem: "iOS, Android, macOS 11+, Windows 10+",
        url: absoluteUrl(locale, "/"),
        image: `${SITE_URL}/app-icon.png`,
        description: dict.meta.homeDescription,
        inLanguage: locale,
        installUrl: [APP_STORE_URL, PLAY_STORE_URL, APPGALLERY_URL],
        downloadUrl: [
          APP_STORE_URL,
          PLAY_STORE_URL,
          APPGALLERY_URL,
          `${SITE_URL}/download/macos`,
          `${SITE_URL}/download/windows`,
        ],
        featureList: [
          t.features.card1Title,
          t.features.card2Title,
          t.features.card3Title,
          t.trust.noData,
          t.trust.noAds,
          t.trust.noTrackers,
          t.trust.anonymous,
        ],
        offers: [
          {
            "@type": "Offer",
            name: "Chattr",
            price: 0,
            priceCurrency: "RUB",
            availability: "https://schema.org/InStock",
          },
          {
            "@type": "Offer",
            name: "Chattr Pro",
            price: 150,
            priceCurrency: "RUB",
            url: absoluteUrl(locale, "/pricing"),
            availability: "https://schema.org/InStock",
          },
        ],
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${absoluteUrl(locale, "/")}#faq`,
        inLanguage: locale,
        mainEntity: t.faq.items.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main>
        <section className={styles.hero} data-landscape="">
          <div className={styles.heroGrid}>
            <div className={styles.heroText}>
              <span className={styles.eyebrow}>
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                  <path d="m8.5 12 2.5 2.5 5-5" />
                </svg>
                {t.hero.eyebrow}
              </span>
              <h1 className={styles.title}>
                {t.hero.titleLine1}
                <br />
                <span>{t.hero.titleAccent}</span>
              </h1>
              <p className={styles.tagline}>{t.hero.tagline}</p>
              <div className={styles.actions}>
                <Link
                  href={localizedPath(locale, "/download")}
                  className={styles.download}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3v12m-5-5 5 5 5-5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                  </svg>
                  {dict.nav.download} Chattr
                </Link>
                <div className={styles.platforms}>
                  <a
                    href={APP_STORE_URL}
                    aria-label="App Store"
                    title="App Store"
                  >
                    <AppleGlyph size={23} />
                    <span>App Store</span>
                  </a>
                  <a
                    href={PLAY_STORE_URL}
                    aria-label="Google Play"
                    title="Google Play"
                  >
                    <PlayGlyph size={22} />
                    <span>Google Play</span>
                  </a>
                  <a
                    href={APPGALLERY_URL}
                    aria-label="AppGallery"
                    title="AppGallery"
                  >
                    <AppGalleryGlyph />
                  </a>
                  <a href={macDownloadUrl} aria-label="macOS" title="macOS">
                    <svg
                      width="23"
                      height="23"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      fill="none"
                      strokeLinecap="round"
                    >
                      <rect x="2" y="4" width="20" height="14" rx="2" />
                      <path d="M12 18v3m-4 0h8" />
                    </svg>
                  </a>
                  <a
                    href={windowsDownloadUrl}
                    aria-label="Windows"
                    title="Windows"
                  >
                    <WindowsGlyph />
                  </a>
                </div>
              </div>
            </div>
            <div className={styles.scene}>
              <Image
                src="/alpine.webp"
                alt=""
                fill
                unoptimized
                priority
                className={styles.landscape}
              />
              <div className={styles.messages} aria-hidden="true">
                <div>
                  {t.preview.msg1}{" "}
                  <svg viewBox="0 0 25 20" width="1.25em" height="1em">
                    <path fill="#6996b3" d="M0 19 10 1l10 18Z" />
                    <path fill="#406f89" d="m10 19 8-13 7 13Z" />
                    <path fill="#d9eef8" d="M5 10 10 1l5 9-4-2-2 3-2-3Z" />
                    <path fill="#58a67a" d="M0 19q8-9 25 0Z" />
                  </svg>{" "}
                  <small>10:24</small>
                </div>
                <div>
                  {t.preview.msg2}{" "}
                  <small>
                    10:25{" "}
                    <svg
                      width="17"
                      height="12"
                      viewBox="0 0 18 12"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m1 6 4 4 8-8M8 9l1 1 8-8" />
                    </svg>
                  </small>
                  <b>
                    <svg
                      viewBox="0 0 24 24"
                      width="1.15em"
                      height="1.15em"
                      fill="#ee4956"
                    >
                      <path d="M12 22C-10 9 6-4 12 5c6-9 22 4 0 17" />
                    </svg>
                  </b>
                </div>
              </div>
              <a className={styles.scroll} href="#features">
                <svg
                  width="18"
                  height="23"
                  viewBox="0 0 18 23"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M9 2v18m-6-6 6 6 6-6" />
                </svg>
                {t.hero.scroll}
              </a>
            </div>
          </div>
        </section>
        {/* Trust strip */}
        <section className={styles.trustStrip}>
          <div className={styles.trustInner}>
            <span className={styles.trustItem}>
              <span className={styles.trustDot} />
              {t.trust.noData}
            </span>
            <span className={styles.trustItem}>
              <span className={styles.trustDot} />
              {t.trust.noAds}
            </span>
            <span className={styles.trustItem}>
              <span className={styles.trustDot} />
              {t.trust.noTrackers}
            </span>
            <span className={styles.trustItem}>
              <span className={styles.trustDot} />
              {t.trust.anonymous}
            </span>
          </div>
        </section>

        <Flight features={t.features} />
        {/* FAQ */}
        <section id="faq" className={styles.faq}>
          <div className={styles.faqInner}>
            <span className={styles.featuresEyebrow}>{t.faq.eyebrow}</span>
            <h2 className={styles.sectionTitle}>
              {t.faq.title}{" "}
              <span className={styles.sectionTitleAccent}>
                {t.faq.titleAccent}
              </span>
            </h2>
            <div className={styles.faqList}>
              {t.faq.items.map((item) => (
                <details key={item.q} className={styles.faqItem}>
                  <summary className={styles.faqQuestion}>
                    <span>{item.q}</span>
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
                  <p className={styles.faqAnswer}>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Comparisons and the blog were reachable only from the footer, which
            is where discovery went to die. */}
        <section className={styles.reading}>
          <div className={styles.readingInner}>
            <span className={styles.featuresEyebrow}>{t.reading.eyebrow}</span>
            <h2 className={styles.sectionTitle}>
              {t.reading.title}{" "}
              <span className={styles.sectionTitleAccent}>
                {t.reading.titleAccent}
              </span>
            </h2>
            <div className={styles.readingGrid}>
              <Link
                href={localizedPath(locale, "/compare")}
                className={styles.readingCard}
              >
                <h3 className={styles.readingCardTitle}>
                  {t.reading.compareTitle}
                </h3>
                <p className={styles.readingCardDesc}>
                  {t.reading.compareDesc}
                </p>
                <span className={styles.readingCardCta}>
                  {t.reading.compareCta} &rarr;
                </span>
              </Link>
              <Link
                href={localizedPath(locale, "/blog")}
                className={styles.readingCard}
              >
                <h3 className={styles.readingCardTitle}>
                  {t.reading.blogTitle}
                </h3>
                <p className={styles.readingCardDesc}>{t.reading.blogDesc}</p>
                <span className={styles.readingCardCta}>
                  {t.reading.blogCta} &rarr;
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section id="download" className={styles.ctaSection}>
          <div className={styles.ctaInner}>
            <h2 className={styles.ctaTitle}>{t.cta.title}</h2>
            <p className={styles.ctaDesc}>{t.cta.desc}</p>
            <div className={styles.ctaCtas}>
              <a href={APP_STORE_URL} className={styles.primaryCta}>
                <AppleGlyph />
                App Store
              </a>
              <a href={PLAY_STORE_URL} className={styles.primaryCta}>
                <PlayGlyph />
                Google Play
              </a>
              <a href={APPGALLERY_URL} className={styles.primaryCta}>
                <AppGalleryGlyph />
                AppGallery
              </a>
              <a href={macDownloadUrl} className={styles.pillCta}>
                <AppleGlyph />
                Mac
              </a>
              <a href={windowsDownloadUrl} className={styles.pillCta}>
                <WindowsGlyph />
                Windows
              </a>
            </div>
            <Link
              href={localizedPath(locale, "/support")}
              className={styles.ctaSupport}
            >
              {t.cta.support}
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div className={styles.footerBrand}>
              <div className={styles.footerLogoRow}>
                <Image
                  src="/app-icon.png"
                  alt="Chattr"
                  width={48}
                  height={48}
                  className={styles.footerIcon}
                />
                <span className={styles.footerLogo}>Chattr</span>
              </div>
              <p className={styles.footerTagline}>{dict.footer.tagline}</p>
            </div>

            <div className={styles.footerColumn}>
              <h4 className={styles.footerHeading}>
                {dict.footer.contactsHeading}
              </h4>
              <a
                href="mailto:mkabaevuk@gmail.com"
                className={styles.footerContact}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  width="16"
                  height="16"
                  aria-hidden="true"
                >
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                mkabaevuk@gmail.com
              </a>
            </div>

            <div className={styles.footerColumn}>
              <h4 className={styles.footerHeading}>
                {dict.footer.legalHeading}
              </h4>
              <Link
                href={localizedPath(locale, "/privacy")}
                className={styles.footerLink}
              >
                {dict.footer.privacy}
              </Link>
              <Link
                href={localizedPath(locale, "/privacy-connect")}
                className={styles.footerLink}
              >
                {dict.footer.privacyConnect}
              </Link>
              <Link
                href={localizedPath(locale, "/terms")}
                className={styles.footerLink}
              >
                {dict.footer.terms}
              </Link>
              <Link
                href={localizedPath(locale, "/refund")}
                className={styles.footerLink}
              >
                {dict.footer.refund}
              </Link>
              <Link
                href={localizedPath(locale, "/data-deletion")}
                className={styles.footerLink}
              >
                {dict.footer.dataDeletion}
              </Link>
            </div>

            <div className={styles.footerColumn}>
              <h4 className={styles.footerHeading}>{dict.footer.navHeading}</h4>
              <Link
                href={localizedPath(locale, "/pricing")}
                className={styles.footerLink}
              >
                {dict.footer.pricing}
              </Link>
              <Link
                href={localizedPath(locale, "/account")}
                className={styles.footerLink}
              >
                {dict.footer.account}
              </Link>
              <Link
                href={localizedPath(locale, "/compare")}
                className={styles.footerLink}
              >
                {dict.footer.compare}
              </Link>
              <Link
                href={localizedPath(locale, "/blog")}
                className={styles.footerLink}
              >
                {dict.footer.blog}
              </Link>
              <Link
                href={localizedPath(locale, "/support")}
                className={styles.footerLink}
              >
                {dict.footer.support}
              </Link>
              <a href={APP_STORE_URL} className={styles.footerLink}>
                App Store
              </a>
              <a href={PLAY_STORE_URL} className={styles.footerLink}>
                Google Play
              </a>
              <a href={APPGALLERY_URL} className={styles.footerLink}>
                AppGallery
              </a>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <p className={styles.copyright}>
              &copy; {new Date().getFullYear()} Chattr. {dict.footer.rights}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
