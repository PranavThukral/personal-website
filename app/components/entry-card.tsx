import Link from "next/link";
import Image from "next/image";
import type { Entry } from "../portfolio";
import { EntryCover } from "./entry-cover";
import { Icon } from "./glyph";

export function EntryCard({ entry }: { entry: Entry }) {
  if (entry.kind === "work") {
    return (
      <Link className="work-row" href={`/work/${entry.slug}`}>
        <span className={`work-mark work-${entry.cover}`}>
          <Image
            src={`/logos/${entry.cover}.svg`}
            alt=""
            width={44}
            height={44}
          />
        </span>
        <div className="work-detail">
          <h3>
            {entry.title} <span>{entry.subtitle}</span>
          </h3>
          <p>{entry.teaser}</p>
        </div>
        <span className="work-period">{entry.period}</span>
        <Icon className="entry-arrow" name="arrow" />
      </Link>
    );
  }

  return (
    <Link className="entry-card" href={`/${entry.kind}/${entry.slug}`}>
      <EntryCover entry={entry} />
      <div className="entry-title-line">
        <h3>{entry.title}</h3>
        <span>{entry.caption ?? entry.subtitle}</span>
        <Icon className="entry-arrow" name="arrow" />
      </div>
    </Link>
  );
}
