/**
 * Chattr for Windows — the Windows messenger (not Chattr Connect, the VPN app).
 * NSIS installer, per user, served by Caddy from /var/www/chattr-downloads/win-chat
 * at https://chattr-app.com/win-chat/ (latest.yml there is the in-app updater's feed).
 *
 * The manifest is written by arc-chat/scripts/publish-win-chat.sh:
 *   { "version": "0.9.1", "filename": "Chattr-Setup-0.9.1.exe",
 *     "url": "https://chattr-app.com/win-chat/Chattr-Setup-0.9.1.exe",
 *     "size": 113341184, "sha256": "…", "minimumSystemVersion": "10.0",
 *     "releasedAt": "2027-01-02T…Z" }
 *
 * The app's force-update screen links to /download/windows-chat.
 */

import { feedFetchOptions } from "./feedCache";
export const WIN_CHAT_FEED_URL =
  process.env.NEXT_PUBLIC_WIN_CHAT_FEED_URL || "https://chattr-app.com/win-chat";

export type WinChatAsset = {
  url: string;
  filename: string;
  sizeBytes: number;
  sha256: string;
  version: string;
  minimumSystemVersion: string;
  releasedAt: string | null;
};

interface WinChatManifest {
  version?: string;
  filename?: string;
  size?: number;
  sha256?: string;
  minimumSystemVersion?: string;
  releasedAt?: string;
}

export async function getWinChatRelease(fresh = false): Promise<WinChatAsset | null> {
  try {
    const res = await fetch(`${WIN_CHAT_FEED_URL}/latest.json`, {
      ...feedFetchOptions(fresh),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const m = (await res.json()) as WinChatManifest;
    if (!m.filename || !m.version) return null;
    return {
      // Always our own host, whatever the manifest says.
      url: `${WIN_CHAT_FEED_URL}/${encodeURIComponent(m.filename)}`,
      filename: m.filename,
      sizeBytes: m.size ?? 0,
      sha256: m.sha256 ?? "",
      version: m.version,
      minimumSystemVersion: m.minimumSystemVersion ?? "10.0",
      releasedAt: m.releasedAt ?? null,
    };
  } catch {
    return null;
  }
}
