import Image from "next/image";
import type { Entry } from "../portfolio";
import styles from "./project-artwork.module.css";

const compositions = {
  "the-pitch-deck": {
    theme: "pitch",
    // The Business opportunity card, taken from the real homepage screenshot.
    detail: { x: 55, y: 568, width: 375, height: 230 },
  },
  bankingbench: {
    theme: "banking",
    // The comparison card, including the original before/after evaluation data.
    detail: { x: 719, y: 164, width: 472, height: 461 },
  },
  threadline: {
    theme: "threadline",
    // The actual response-needed state and next-action panel.
    detail: { x: 964, y: 235, width: 285, height: 252 },
  },
} as const;

type ProjectSlug = keyof typeof compositions;

/** Art direction around genuine product pixels; no interface is redrawn here. */
export function ProjectArtwork({
  entry,
  article = false,
}: {
  entry: Entry;
  article?: boolean;
}) {
  const composition = compositions[entry.slug as ProjectSlug];
  if (!entry.image || !composition) return null;

  const { detail } = composition;
  // The zoomed detail can span 1.4x the cover width. Share that sharper source
  // between both layers so the browser can reuse a single image request.
  const sizes = article
    ? "(max-width: 800px) 140vw, 1080px"
    : "(max-width: 700px) 140vw, (max-width: 1440px) 70vw, 980px";

  return (
    <div
      className={`entry-cover ${styles.artwork} ${styles[composition.theme]}`}
      aria-hidden="true"
    >
      <div className={styles.light} />
      <div className={styles.contour} />
      <div className={styles.mainWindow}>
        <div className={styles.windowChrome}>
          <span />
          <span />
          <span />
          <i />
        </div>
        <Image
          className={styles.mainScreenshot}
          src={entry.image}
          width={1280}
          height={800}
          sizes={sizes}
          preload={article}
          alt=""
        />
      </div>
      <div
        className={styles.detailWindow}
        style={{ aspectRatio: `${detail.width} / ${detail.height}` }}
      >
        <Image
          className={styles.detailScreenshot}
          src={entry.image}
          width={1280}
          height={800}
          sizes={sizes}
          style={{
            width: `${(1280 / detail.width) * 100}%`,
            height: `${(800 / detail.height) * 100}%`,
            left: `${(-detail.x / detail.width) * 100}%`,
            top: `${(-detail.y / detail.height) * 100}%`,
          }}
          alt=""
        />
      </div>
    </div>
  );
}
