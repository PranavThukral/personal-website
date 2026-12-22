import Image from "next/image";
import type { Entry } from "../portfolio";
import { ProjectArtwork } from "./project-artwork";

export function EntryCover({
  entry,
  article = false,
}: {
  entry: Entry;
  article?: boolean;
}) {
  if (entry.kind === "projects" && entry.slug !== "miscell") {
    return <ProjectArtwork entry={entry} article={article} />;
  }

  if (entry.image) {
    return (
      <div
        className={`entry-cover image-cover${article ? " article-cover" : ""}`}
      >
        <Image
          src={entry.image}
          alt={entry.imageAlt ?? entry.title}
          fill
          sizes={
            article
              ? "(max-width: 800px) 100vw, 768px"
              : "(max-width: 700px) 100vw, (max-width: 1440px) 50vw, 700px"
          }
          preload={article}
        />
      </div>
    );
  }

  return (
    <div
      className={`entry-cover brand-cover ${entry.cover}-cover${article ? " article-cover" : ""}`}
      aria-hidden="true"
    >
      <div className="cover-topline">
        <span>{entry.cover === "rbc" ? "Summer 2026" : "2025 – 2026"}</span>
      </div>
      <div className="brand-orbit" />
      <div className="brand-orbit brand-orbit-inner" />
      <div className="brand-grid" />
      <div className="brand-mark">
        {entry.cover === "rbc" ? (
          <Image
            className="rbc-logo"
            src="/logos/rbc.svg"
            width={96}
            height={128}
            alt=""
          />
        ) : (
          <Image
            className="foes-logo"
            src="/logos/foes.svg"
            width={240}
            height={90}
            alt=""
          />
        )}
      </div>
      <div className="cover-bottomline">
        <span>{entry.subtitle}</span>
      </div>
    </div>
  );
}
