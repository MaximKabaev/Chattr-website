import type { Metadata } from "next";
import DownloadBody from "./_components/DownloadBody";
import { getDesktopRelease } from "@/lib/desktopRelease";
import { getAndroidRelease } from "@/lib/androidRelease";
import { getMacChatRelease } from "@/lib/macChatRelease";
import { getWinChatRelease } from "@/lib/winChatRelease";
import { getDictionary } from "@/i18n/dictionaries";
import { defaultLocale, isLocale } from "@/i18n/config";
import { alternatesFor } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const resolved = isLocale(locale) ? locale : defaultLocale;
  const t = getDictionary(resolved).download;
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: alternatesFor(resolved, "/download"),
  };
}

export const revalidate = 60;

export default async function DownloadPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;
  const dict = getDictionary(locale);
  const [release, android, macChat, winChat] = await Promise.all([
    getDesktopRelease(),
    getAndroidRelease(),
    getMacChatRelease(),
    getWinChatRelease(),
  ]);
  return (
    <DownloadBody
      release={release}
      android={android}
      macChat={macChat}
      winChat={winChat}
      locale={locale}
      t={dict.download}
    />
  );
}
