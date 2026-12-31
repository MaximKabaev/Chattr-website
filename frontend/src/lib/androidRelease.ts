/**
 * Sideload APK for Chattr Connect (Android). Served by Caddy from
 * /var/www/chattr-downloads/android at https://chattr-app.com/android/ —
 * for phones without Google Play (Huawei/Honor on HarmonyOS/EMUI) and anyone
 * who can't reach Play from Russia.
 *
 * The manifest is written by arc-chat/scripts/publish-connect-apk.sh:
 *   { "version": "1.0.7", "versionCode": 11, "filename": "Chattr-Connect-1.0.7.apk",
 *     "size": 143048591, "sha256": "…", "releasedAt": "2026-11-30T…Z" }
 */

import { feedFetchOptions } from "./feedCache";
export const ANDROID_FEED_URL =
  process.env.NEXT_PUBLIC_ANDROID_FEED_URL || "https://chattr-app.com/android";

export type AndroidAsset = {
  url: string;
  filename: string;
  sizeBytes: number;
  sha256: string;
  version: string;
  versionCode: number;
  releasedAt: string | null;
};

interface AndroidManifest {
  version?: string;
  versionCode?: number;
  filename?: string;
  size?: number;
  sha256?: string;
  releasedAt?: string;
}

export async function getAndroidRelease(fresh = false): Promise<AndroidAsset | null> {
  try {
    const res = await fetch(`${ANDROID_FEED_URL}/latest.json`, {
      ...feedFetchOptions(fresh),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const m = (await res.json()) as AndroidManifest;
    if (!m.filename || !m.version) return null;
    return {
      url: `${ANDROID_FEED_URL}/${encodeURIComponent(m.filename)}`,
      filename: m.filename,
      sizeBytes: m.size ?? 0,
      sha256: m.sha256 ?? "",
      version: m.version,
      versionCode: m.versionCode ?? 0,
      releasedAt: m.releasedAt ?? null,
    };
  } catch {
    return null;
  }
}
