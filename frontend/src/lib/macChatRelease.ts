/**
 * Chattr for Mac — the native macOS messenger (not Chattr Connect, the VPN
 * app). Universal DMG (Apple Silicon + Intel), Developer ID signed and
 * notarized, served by Caddy from /var/www/chattr-downloads/mac-chat at
 * https://chattr-app.com/mac-chat/.
 *
 * The manifest is written by arc-chat/scripts/publish-mac-chat.sh:
 *   { "version": "1.0.0", "build": 1, "filename": "Chattr-Mac-1.0.0.dmg",
 *     "size": 41116009, "sha256": "…", "minimumSystemVersion": "14.0",
 *     "releasedAt": "2026-12-31T…Z" }
 *
 * The app's force-update screen links to /download/mac-chat.
 */

import { feedFetchOptions } from "./feedCache";
export const MAC_CHAT_FEED_URL =
  process.env.NEXT_PUBLIC_MAC_CHAT_FEED_URL || "https://chattr-app.com/mac-chat";

export type MacChatAsset = {
  url: string;
  filename: string;
  sizeBytes: number;
  sha256: string;
  version: string;
  build: number;
  minimumSystemVersion: string;
  releasedAt: string | null;
};

interface MacChatManifest {
  version?: string;
  build?: number;
  filename?: string;
  size?: number;
  sha256?: string;
  minimumSystemVersion?: string;
  releasedAt?: string;
}

export async function getMacChatRelease(fresh = false): Promise<MacChatAsset | null> {
  try {
    const res = await fetch(`${MAC_CHAT_FEED_URL}/latest.json`, {
      ...feedFetchOptions(fresh),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const m = (await res.json()) as MacChatManifest;
    if (!m.filename || !m.version) return null;
    return {
      url: `${MAC_CHAT_FEED_URL}/${encodeURIComponent(m.filename)}`,
      filename: m.filename,
      sizeBytes: m.size ?? 0,
      sha256: m.sha256 ?? "",
      version: m.version,
      build: m.build ?? 0,
      minimumSystemVersion: m.minimumSystemVersion ?? "14.0",
      releasedAt: m.releasedAt ?? null,
    };
  } catch {
    return null;
  }
}
