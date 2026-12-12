"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import styles from "./AlpineLoop.module.css";

export default function AlpineLoop({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const override = useRef<boolean | null>(null);

  useEffect(() => {
    const video = ref.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onscreen = false;
    function update() {
      if (
        onscreen &&
        !document.hidden &&
        (override.current ?? !reduced.matches)
      ) {
        video.play().catch(() => {
          /* The poster and play control remain available. */
        });
      } else video.pause();
    }
    function preferenceChanged() {
      override.current = null;
      update();
    }
    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    reduced.addEventListener("change", preferenceChanged);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", preferenceChanged);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  function toggle() {
    const video = ref.current!;
    override.current = video.paused;
    if (video.paused)
      video.play().catch(() => {
        override.current = null;
      });
    else video.pause();
  }
  const label =
    locale === "ru"
      ? playing
        ? "Приостановить анимацию"
        : "Воспроизвести анимацию"
      : playing
        ? "Pause animation"
        : "Play animation";
  return (
    <>
      <video
        className={[styles.film, className].filter(Boolean).join(" ")}
        ref={ref}
        aria-hidden="true"
        loop
        muted
        playsInline
        disablePictureInPicture
        preload="none"
        poster="/alpine-loop.webp"
        src="/alpine-loop.mp4"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className={styles.toggle}
        aria-label={label}
        title={label}
        onClick={toggle}
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="currentColor"
        >
          {playing ? (
            <path d="M3 2h3.5v12H3zm6.5 0H13v12H9.5z" />
          ) : (
            <path d="M3 1.5 14 8 3 14.5Z" />
          )}
        </svg>
      </button>
    </>
  );
}
