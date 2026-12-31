"use client";

import styles from "../download.module.css";
import { useDetectedPlatform, type Platform } from "./detectPlatform";

interface CardLabels {
  recommended: string;
  soon: string;
  download: string;
  unavailable: string;
}

interface Props {
  platform: Platform;
  title: string;
  subtitle: string;
  size: string;
  /**
   * Per-platform version + release date line, already formatted by the
   * server component (e.g. "Версия 0.2.6 · 10 июня 2026 г."). null when the
   * platform's feed isn't reachable yet.
   */
  versionMeta: string | null;
  href: string | null;
  icon: React.ReactNode;
  labels: CardLabels;
  /** Badge for these detected platforms instead of just `platform`. */
  recommendFor?: Platform[];
}

export default function PlatformCard({
  platform,
  title,
  subtitle,
  size,
  versionMeta,
  href,
  icon,
  labels,
  recommendFor,
}: Props) {
  const detected = useDetectedPlatform();
  const available = !!href;
  // Never badge a card the visitor can't actually download.
  const recommended =
    available && (recommendFor ? !!detected && recommendFor.includes(detected) : detected === platform);

  return (
    <a
      href={href ?? "#"}
      className={`${styles.platformCard} ${recommended ? styles.platformCardRecommended : ""} ${!available ? styles.platformCardDisabled : ""}`}
      aria-disabled={!available}
      onClick={(e) => {
        if (!available) e.preventDefault();
      }}
    >
      {recommended && <span className={styles.recommendedBadge}>{labels.recommended}</span>}
      <div className={styles.platformIcon} aria-hidden="true">
        {icon}
      </div>
      <div className={styles.platformText}>
        <div className={styles.platformTitle}>{title}</div>
        <div className={styles.platformSubtitle}>{subtitle}</div>
        {versionMeta && (
          <div className={styles.platformVersion}>{versionMeta}</div>
        )}
      </div>
      <div className={styles.platformMeta}>
        <span className={styles.platformSize}>{available ? size : labels.soon}</span>
        <span className={styles.platformAction}>
          {available ? labels.download : labels.unavailable}
        </span>
      </div>
    </a>
  );
}
