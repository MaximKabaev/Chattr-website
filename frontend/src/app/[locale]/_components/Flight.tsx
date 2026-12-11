"use client";

import { useEffect, useRef } from "react";
import styles from "../page.module.css";
import type { Dictionary } from "@/i18n/dictionaries";

export default function Flight({
  features,
}: {
  features: Dictionary["home"]["features"];
}) {
  const section = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = section.current!;
    const video = film.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const chapters = Array.from(el.querySelectorAll("article"));
    const stacked = window.matchMedia("(max-width: 680px)");
    let target = 0;
    // Coalesce fast scrolling while the decoder is seeking.
    function seek() {
      if (
        !video.seeking &&
        video.readyState >= 1 &&
        Math.abs(video.currentTime - target) > 0.025
      )
        video.currentTime = target;
    }
    function update() {
      const bounds = el.getBoundingClientRect();
      const start = innerHeight * 0.46;
      const travel = Math.max(1, bounds.height - innerHeight * 0.16);
      const progress = Math.max(0, Math.min(1, (start - bounds.top) / travel));
      // On phones the video occupies the top third of the screen.
      const focusLine = innerHeight * (stacked.matches ? 0.62 : 0.5);
      const active = chapters.findIndex(
        (chapter) => chapter.getBoundingClientRect().bottom > focusLine,
      );
      chapters.forEach((chapter, i) =>
        chapter.toggleAttribute(
          "data-active",
          i === (active < 0 ? chapters.length - 1 : active),
        ),
      );
      if (motion.matches || !Number.isFinite(video.duration)) return;
      target = progress * (video.duration - 1 / 30);
      seek();
    }
    video.addEventListener("loadedmetadata", update);
    video.addEventListener("seeked", seek);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    motion.addEventListener("change", update);
    update();
    return () => {
      video.removeEventListener("loadedmetadata", update);
      video.removeEventListener("seeked", seek);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      motion.removeEventListener("change", update);
    };
  }, []);
  return (
    <section className={styles.flight} ref={section} id="features">
      <div className={styles.stage}>
        <video
          aria-hidden="true"
          ref={film}
          muted
          playsInline
          preload="metadata"
          poster="/flight.webp"
        >
          <source
            src="/flight.mp4"
            type="video/mp4"
            media="(prefers-reduced-motion: no-preference)"
          />
        </video>
      </div>
      <div className={styles.chapters}>
        <header className={styles.flightHeading}>
          <span className={styles.featuresEyebrow}>{features.eyebrow}</span>
          <h2 className={styles.sectionTitle}>
            {features.title} <span>{features.titleAccent}</span>
          </h2>
        </header>
        {[
          [features.card1Title, features.card1Desc],
          [features.card2Title, features.card2Desc],
          [features.card3Title, features.card3Desc],
        ].map(([title, desc], i) => (
          <article key={title}>
            <span>0{i + 1}</span>
            <div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
