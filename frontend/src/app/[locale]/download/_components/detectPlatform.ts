"use client";

import { useEffect, useState } from "react";

export type Platform = "windows" | "macArm64" | "macIntel" | "android";

interface UserAgentData {
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }>;
}

function userAgentData(): UserAgentData | undefined {
  return (navigator as unknown as { userAgentData?: UserAgentData }).userAgentData;
}

/**
 * Chromium exposes the real CPU architecture through high-entropy client
 * hints ("arm" | "x86"). Safari and Firefox don't implement it at all.
 */
async function macArchFromClientHints(): Promise<Platform | null> {
  const uaData = userAgentData();
  if (!uaData?.getHighEntropyValues) return null;
  try {
    const { architecture } = await uaData.getHighEntropyValues(["architecture"]);
    if (architecture === "arm") return "macArm64";
    if (architecture === "x86") return "macIntel";
  } catch {
    // Rejects on some hardened/privacy configurations.
  }
  return null;
}

/**
 * Fallback for Safari and Firefox: the unmasked WebGL renderer names the GPU,
 * and on a Mac the GPU implies the CPU. Apple Silicon reports "Apple GPU" or
 * "Apple M<n>"; Intel Macs report an Intel, AMD or NVIDIA part. Anything else
 * (including a browser that masks the string) stays unknown on purpose.
 */
function macArchFromWebGL(): Platform | null {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") as WebGLRenderingContext | null;
    if (!gl) return null;

    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(
      ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    );
    gl.getExtension("WEBGL_lose_context")?.loseContext();

    if (/intel|amd|radeon|nvidia|geforce/i.test(renderer)) return "macIntel";
    if (/apple/i.test(renderer)) return "macArm64";
  } catch {
    // WebGL can be blocked outright; treat that as unknown.
  }
  return null;
}

async function detect(): Promise<Platform | null> {
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent;
  const platform = userAgentData()?.platform ?? "";

  // Before the desktop checks: Android UAs can mention "Linux" but never Win/Mac.
  if (/Android/i.test(platform) || /Android/i.test(ua)) return "android";
  if (/Win/i.test(platform) || /Windows/i.test(ua)) return "windows";

  // navigator.platform reports "MacIntel" even on Apple Silicon, so it can only
  // tell us we're on a Mac. Which Mac takes the two probes below, and when
  // neither answers we return null so no card is recommended: sending an Intel
  // user to the arm64 build hands them a disk image that will not launch.
  if (/Mac/i.test(platform) || /Macintosh|Mac OS X/i.test(ua)) {
    return (await macArchFromClientHints()) ?? macArchFromWebGL();
  }
  return null;
}

let pending: Promise<Platform | null> | null = null;

/** Shared across cards so the probes run once per page, not once per card. */
export function useDetectedPlatform(): Platform | null {
  const [detected, setDetected] = useState<Platform | null>(null);

  useEffect(() => {
    let active = true;
    pending ??= detect();
    pending.then((result) => {
      if (active) setDetected(result);
    });
    return () => {
      active = false;
    };
  }, []);

  return detected;
}
