import AlpineLoop from "../../_components/AlpineLoop";
import Link from "next/link";
import PlatformCard from "./PlatformCard";
import {
  formatBytes,
  type DesktopRelease,
} from "@/lib/desktopRelease";
import type { AndroidAsset } from "@/lib/androidRelease";
import type { MacChatAsset } from "@/lib/macChatRelease";
import {
  APP_STORE_URL,
  PLAY_STORE_URL,
  APPGALLERY_URL,
  MacOSGlyph,
  PlayGlyph,
  AppGalleryGlyph,
} from "@/lib/stores";
import styles from "../download.module.css";
import { localizedPath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

interface Props {
  release: DesktopRelease | null;
  android: AndroidAsset | null;
  macChat: MacChatAsset | null;
  locale: Locale;
  t: Dictionary["download"];
}

function formatDate(iso: string | null, intlLocale: string): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat(intlLocale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function AppleGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}

function WindowsGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
      <path d="M3 5.479l7.377-1.005.003 7.116-7.373.042L3 5.479zm7.374 6.929l.006 7.123-7.373-1.014v-6.165l7.367.056zm.895-8.065L21.05 3v8.584l-9.781.078V4.343zm9.783 8.221l-.002 8.546-9.781-1.38-.014-7.18 9.797.014z" />
    </svg>
  );
}

function AndroidGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true">
      <path d="M17.6 9.48l1.84-3.18a.38.38 0 0 0-.14-.52.38.38 0 0 0-.52.14l-1.86 3.22a11.5 11.5 0 0 0-9.84 0L5.22 5.92a.38.38 0 0 0-.52-.14.38.38 0 0 0-.14.52L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
    </svg>
  );
}

export default function DownloadBody({ release, android, macChat, locale, t }: Props) {
  const intlLocale = locale === "en" ? "en-US" : "ru-RU";

  const cardLabels = {
    recommended: t.cardRecommended,
    soon: t.cardSoon,
    download: t.cardDownload,
    unavailable: t.cardUnavailable,
  };

  const winSize = release?.windows ? formatBytes(release.windows.sizeBytes) : "—";
  const macArmSize = release?.macArm64
    ? formatBytes(release.macArm64.sizeBytes)
    : "—";
  const macIntelSize = release?.macIntel
    ? formatBytes(release.macIntel.sizeBytes)
    : "—";

  const versionMeta = (
    entry: { version: string; releasedAt: string | null } | undefined | null,
  ) =>
    entry
      ? `${t.versionPrefix} ${entry.version}${entry.releasedAt ? ` · ${formatDate(entry.releasedAt, intlLocale)}` : ""}`
      : null;

  const androidSize = android ? formatBytes(android.sizeBytes) : "—";
  const macChatSize = macChat ? formatBytes(macChat.sizeBytes) : "—";
  const macChatMeta = versionMeta(macChat);
  const androidMeta = versionMeta(android);
  const winMeta = versionMeta(release?.windows);
  const macArmMeta = versionMeta(release?.macArm64);
  const macIntelMeta = versionMeta(release?.macIntel);

  // Route clicks through the server-side redirector so downloads can be counted
  // (anonymous PostHog event, no browser tracking) — see /api/download/[platform].
  const downloadHref = (
    platform: "windows" | "macArm64" | "macIntel",
    asset: { url: string } | undefined | null,
  ) => (asset ? `/api/download/${platform}` : null);

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.hero}>
          <AlpineLoop locale={locale} className={styles.scenery} />
          <div className={styles.heroInner}>
            <h1 className={styles.title}>
              {t.titleBefore} <span className={styles.titleAccent}>{t.titleAccent}</span>
            </h1>
            <p className={styles.tagline}>{t.tagline}</p>
          </div>
        </section>

        <section className={styles.platforms} id="mac-chat">
          <h2 className={styles.sectionTitle}>{t.macChatTitle}</h2>
          <div className={styles.platformsInner}>
            <PlatformCard
              platform="macArm64"
              recommendFor={["macArm64", "macIntel"]}
              title={t.macChatCardTitle}
              subtitle={t.macChatSubtitle}
              size={macChatSize}
              versionMeta={macChatMeta}
              href={macChat ? "/api/download/mac-chat" : null}
              icon={<MacOSGlyph />}
              labels={cardLabels}
            />
          </div>
        </section>

        <section className={styles.platforms}>
          <h2 className={styles.sectionTitle}>{t.desktopTitle}</h2>
          <div className={styles.platformsInner}>
            <PlatformCard
              platform="macArm64"
              title="macOS"
              subtitle={t.macSubtitle}
              size={macArmSize}
              versionMeta={macArmMeta}
              href={downloadHref("macArm64", release?.macArm64)}
              icon={<MacOSGlyph />}
              labels={cardLabels}
            />
            <PlatformCard
              platform="macIntel"
              title="macOS"
              subtitle={t.macIntelSubtitle}
              size={macIntelSize}
              versionMeta={macIntelMeta}
              href={downloadHref("macIntel", release?.macIntel)}
              icon={<MacOSGlyph />}
              labels={cardLabels}
            />
            <PlatformCard
              platform="windows"
              title="Windows"
              subtitle={t.windowsSubtitle}
              size={winSize}
              versionMeta={winMeta}
              href={downloadHref("windows", release?.windows)}
              icon={<WindowsGlyph />}
              labels={cardLabels}
            />
          </div>
        </section>

        <section className={styles.mobile}>
          <div className={styles.sectionInner}>
            <h2 className={styles.sectionTitle}>{t.mobileTitle}</h2>
            <div className={styles.storeRow}>
              <a href={APP_STORE_URL} className={styles.storeButton}>
                <AppleGlyph />
                <span>App Store</span>
              </a>
              <a href={PLAY_STORE_URL} className={styles.storeButton}>
                <PlayGlyph />
                <span>Google Play</span>
              </a>
              <a href={APPGALLERY_URL} className={styles.storeButton}>
                <AppGalleryGlyph />
                <span>AppGallery</span>
              </a>
            </div>
            {android && (
              <a href="/api/download/android" className={styles.apkLink}>
                <AndroidGlyph />
                <span>
                  {t.apkLabel}
                  <span className={styles.apkMeta}>
                    {" · "}
                    {androidMeta} · {androidSize}
                  </span>
                </span>
              </a>
            )}
          </div>
        </section>

        <section className={styles.requirements}>
          <div className={styles.requirementsInner}>
            <h2 className={styles.requirementsTitle}>{t.requirementsTitle}</h2>
            <div className={styles.requirementsGrid}>
              <div className={styles.requirementCard}>
                <div className={styles.requirementHead}>
                  <MacOSGlyph />
                  <strong>macOS</strong>
                </div>
                <p>{t.macReq}</p>
                <p>{t.macChatReq}</p>
              </div>
              <div className={styles.requirementCard}>
                <div className={styles.requirementHead}>
                  <WindowsGlyph />
                  <strong>Windows</strong>
                </div>
                <p>{t.windowsReq}</p>
              </div>
            </div>
            <p className={styles.fineprint}>{t.fineprint}</p>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>© {new Date().getFullYear()} Chattr</span>
          <div className={styles.footerLinks}>
            <Link href={localizedPath(locale, "/privacy")}>{t.footerPrivacy}</Link>
            <Link href={localizedPath(locale, "/terms")}>{t.footerTerms}</Link>
            <Link href={localizedPath(locale, "/support")}>{t.footerSupport}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
