import dynamic from "next/dynamic";
import Image from "next/image";
import styles from "./study.module.css";

export const Column = dynamic(() => import("./sheet"));
export const Trace = dynamic(() => import("./trace"));
export const Checker = dynamic(() => import("./checker"));

export function Cover({ alt }: { alt?: string }) {
  return (
    <div className={`entry-cover image-cover ${styles.cover}`}>
      <Image
        src="/miscell/network-wide.jpg"
        alt={alt ?? ""}
        fill
        sizes="(max-width: 800px) 100vw, 780px"
        preload
      />
    </div>
  );
}

export function Walkthrough() {
  return (
    <video
      className={styles.video}
      controls
      playsInline
      preload="none"
      poster="/miscell/poster.jpg"
      src="/miscell/demo.mp4"
      aria-label="Silent video of a neural network training in Excel, then finding five broken formulas in a hackathon budget"
    />
  );
}

export function Downloads() {
  return (
    <div className={styles.links}>
      <a download href="/miscell/Miscell.zip">
        Download Miscell.zip ↓
      </a>
      <a download href="/miscell/Miscell.xlsx">
        Training workbook
      </a>
      <a download href="/miscell/OneError.xlsx">
        One wrong sign
      </a>
      <a download href="/miscell/RepeatedError.xlsx">
        Whole column
      </a>
    </div>
  );
}
