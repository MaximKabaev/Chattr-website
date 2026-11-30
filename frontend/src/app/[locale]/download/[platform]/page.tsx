import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DownloadBody from "../_components/DownloadBody";
import { getDesktopRelease } from "@/lib/desktopRelease";
import { getAndroidRelease } from "@/lib/androidRelease";
import { getDictionary } from "@/i18n/dictionaries";
import { defaultLocale, isLocale, localizedPath } from "@/i18n/config";
import { alternatesFor } from "@/lib/seo";

export const revalidate = 300;

const VALID = new Set(["windows", "macos", "android"]);
const LABELS: Record<string, string> = {
  windows: "Windows",
  macos: "macOS",
  android: "Android",
};

interface Params {
  locale: string;
  platform: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { locale, platform } = await params;
  const resolved = isLocale(locale) ? locale : defaultLocale;
  const t = getDictionary(resolved).download;
  const label = LABELS[platform] ?? "macOS";
  return {
    title: t.platformMetaTitle.replace("{platform}", label),
    description: t.platformMetaDescription.replace("{platform}", label),
    alternates: alternatesFor(resolved, `/download/${platform}`),
  };
}

export default async function PlatformDownloadPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale: raw, platform } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;
  if (!VALID.has(platform)) redirect(localizedPath(locale, "/download"));

  const dict = getDictionary(locale);
  const [release, android] = await Promise.all([
    getDesktopRelease(),
    getAndroidRelease(),
  ]);
  return (
    <DownloadBody
      release={release}
      android={android}
      locale={locale}
      t={dict.download}
    />
  );
}
