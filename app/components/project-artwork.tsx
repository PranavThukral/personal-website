import Image from "next/image";
import { GalleryArtwork } from "./gallery-artwork";
import type { Entry } from "../portfolio";
import styles from "./project-artwork.module.css";

type Composition = {
  theme: string;
  domain: string;
  /** The second window: part of the main screenshot, or another view of the app. */
  detail: { width: number; height: number } & (
    { x: number; y: number } | { src: string; alt: string }
  );
};

const compositions: Record<string, Composition> = {
  "the-pitch-deck": {
    theme: "pitch",
    domain: "thepitchdeck.ca",
    detail: { x: 55, y: 568, width: 375, height: 230 },
  },
  coin: {
    theme: "coin",
    domain: "askcoin.vercel.app",
    detail: { x: 312, y: 112, width: 262, height: 150 },
  },
  bankingbench: {
    theme: "banking",
    domain: "bankingbench.vercel.app",
    detail: {
      src: "/shots/bankingbench-challenge.jpg",
      alt: "Testing a fee of CAD 100.00 catches one of three wrong solutions.",
      width: 1068,
      height: 804,
    },
  },
  "execution-lab": {
    theme: "execution",
    domain: "execution-lab-three.vercel.app",
    detail: {
      src: "/shots/execution-lab-costs.jpg",
      alt: "Total cost of the order: Immediate $697.68, TWAP $16,873.47, Forecast VWAP $13,885.00.",
      width: 1158,
      height: 740,
    },
  },
  threadline: {
    theme: "threadline",
    domain: "threadline-five-rust.vercel.app",
    detail: { x: 976, y: 308, width: 284, height: 197 },
  },
};

/** Editorial compositions around original product screenshots. */
export function ProjectArtwork({
  entry,
  article = false,
}: {
  entry: Entry;
  article?: boolean;
}) {
  const composition = compositions[entry.slug];
  if (!article || !entry.image) return <GalleryArtwork entry={entry} />;

  if (!composition) {
    return (
      <div className="entry-cover image-cover">
        <Image
          src={entry.image}
          alt={entry.imageAlt ?? entry.title}
          fill
          sizes="(max-width: 700px) 100vw, 768px"
          preload={article}
        />
      </div>
    );
  }

  const { detail } = composition;
  // A crop is enlarged from the main screenshot, so both layers share one file.
  const sizes = "(max-width: 800px) 110vw, 960px";

  return (
    <div
      className={`entry-cover ${styles.artwork} ${styles[composition.theme]}`}
      role="img"
      aria-label={[
        `${entry.title}: ${entry.imageAlt ?? entry.title}`,
        "alt" in detail ? detail.alt : "",
      ]
        .join(" ")
        .trim()}
    >
      <div className={styles.light} aria-hidden="true" />
      <div className={styles.orbit} aria-hidden="true" />
      <div className={styles.orbitInner} aria-hidden="true" />
      <div className={styles.mainWindow} aria-hidden="true">
        <div className={styles.windowChrome}>
          <div className={styles.windowDots}>
            <span />
            <span />
            <span />
          </div>
          <span className={styles.windowAddress}>{composition.domain}</span>
          <span className={styles.windowDot} />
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
        aria-hidden="true"
      >
        {"src" in detail ? (
          <Image
            src={detail.src}
            fill
            sizes="(max-width: 800px) 45vw, 350px"
            alt=""
          />
        ) : (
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
        )}
      </div>
    </div>
  );
}
