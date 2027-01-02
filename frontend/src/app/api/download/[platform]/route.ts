import { NextResponse, type NextRequest } from "next/server";
import { getDesktopRelease, type DesktopRelease } from "@/lib/desktopRelease";
import { getAndroidRelease } from "@/lib/androidRelease";
import { getMacChatRelease } from "@/lib/macChatRelease";
import { getWinChatRelease } from "@/lib/winChatRelease";
import { captureAnonymous } from "@/lib/analytics";

/**
 * Download redirector. The download cards link here instead of straight at the
 * installer so we can count downloads server-side (anonymous PostHog event,
 * no cookies, no client IP) before 302-ing to the real asset on the VPS.
 *
 * Lives under /api so the i18n middleware leaves it alone (see middleware.ts).
 */

type DesktopKey = keyof DesktopRelease; // "windows" | "macArm64" | "macIntel"
const DESKTOP: DesktopKey[] = ["windows", "macArm64", "macIntel"];

function isDesktopKey(value: string): value is DesktopKey {
  return (DESKTOP as string[]).includes(value);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ platform: string }> },
) {
  const { platform } = await params;
  const origin = request.nextUrl.origin;
  const fallback = NextResponse.redirect(new URL("/download", origin));

  if (platform === "android") {
    const apk = await getAndroidRelease(true);
    if (!apk) return fallback;
    await captureAnonymous("android_apk_download", {
      platform,
      version: apk.version,
      versionCode: apk.versionCode,
      filename: apk.filename,
      os: "android",
    });
    return NextResponse.redirect(apk.url);
  }

  if (platform === "mac-chat") {
    const dmg = await getMacChatRelease(true);
    if (!dmg) return fallback;
    await captureAnonymous("mac_chat_download", {
      platform,
      version: dmg.version,
      build: dmg.build,
      filename: dmg.filename,
      os: "macos",
    });
    return NextResponse.redirect(dmg.url);
  }

  if (platform === "windows-chat") {
    const exe = await getWinChatRelease(true);
    if (!exe) return fallback;
    await captureAnonymous("windows_chat_download", {
      platform,
      version: exe.version,
      filename: exe.filename,
      os: "windows",
    });
    return NextResponse.redirect(exe.url);
  }

  if (!isDesktopKey(platform)) return fallback;

  const release = await getDesktopRelease(true);
  const asset = release?.[platform] ?? null;

  // Feed unreachable or this platform not built yet — send the user back to the
  // download page rather than 404-ing them.
  if (!asset) return fallback;

  await captureAnonymous("desktop_download", {
    platform,
    version: asset.version,
    filename: asset.filename,
    // Useful for splitting macOS arm64 vs intel in PostHog.
    os: platform === "windows" ? "windows" : "macos",
  });

  return NextResponse.redirect(asset.url);
}
