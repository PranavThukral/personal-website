import Link from "next/link";
import type { Entry } from "../portfolio";
import { EntryCover } from "./entry-cover";
import { Icon } from "./glyph";

export function EntryCard({ entry }: { entry: Entry }) {
  return (
    <Link className="entry-card" href={`/${entry.kind}/${entry.slug}`}>
      <EntryCover entry={entry} />
      <div className="entry-title-line">
        <h3>
          {entry.title}
          <span className="entry-role">
            {entry.kind === "work" ? ` / ${entry.subtitle}` : ""}
          </span>
        </h3>
        <Icon className="entry-arrow" name="arrow" />
      </div>
      <p className="entry-summary">{entry.summary}</p>
      <p className="entry-meta">
        {entry.kind === "work" ? entry.period : entry.tools.join(" · ")}
      </p>
    </Link>
  );
}
