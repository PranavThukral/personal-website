import Link from "next/link";
import type { Entry } from "../portfolio";
import { EntryCover } from "./entry-cover";
import { Icon } from "./glyph";
import { ScrollRail } from "./scroll-rail";

export function EntryArticle({
  entry,
  next,
  cover,
  extras,
}: {
  entry: Entry;
  next?: Entry;
  cover?: React.ReactNode;
  extras?: React.ReactNode[];
}) {
  return (
    <main id="main-content" className="article-main">
      <ScrollRail
        items={[
          { id: "overview", label: "Overview" },
          ...entry.sections.map((section, index) => ({
            id: `article-section-${index + 1}`,
            label: section.title,
          })),
          ...(entry.changes ? [{ id: "changes", label: "What changed" }] : []),
        ]}
      />
      <div className="article-nav">
        <Link href={entry.kind === "work" ? "/#experience" : "/#projects"}>
          <Icon name="back" /> Back to{" "}
          {entry.kind === "work" ? "experience" : "projects"}
        </Link>
        <div className="article-external-links">
          {entry.link ? (
            <a href={entry.link.href} target="_blank" rel="noopener noreferrer">
              Website <Icon name="arrow" />
            </a>
          ) : null}
          {entry.repository ? (
            <a
              href={entry.repository}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <Icon name="arrow" />
            </a>
          ) : null}
        </div>
      </div>
      <article>
        <header className="article-heading">
          <p className="article-category">
            {entry.kind === "work" ? "Work experience" : "Project"}
          </p>
          <h1>{entry.title}</h1>
          <p>
            {entry.subtitle}
            {entry.period ? ` · ${entry.period}` : ""}
          </p>
        </header>
        {cover ?? <EntryCover entry={entry} article />}
        <div id="overview" className="article-overview">
          <dl className="article-facts">
            {entry.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="article-abstract">
            <h2>Overview</h2>
            <p>{entry.summary}</p>
            <h2>Tools</h2>
            <p>{entry.tools.join(" · ")}</p>
          </div>
        </div>
        <div className="article-body">
          {entry.sections.map((section, index) => (
            <section id={`article-section-${index + 1}`} key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {extras?.[index]}
            </section>
          ))}
          {entry.changes ? (
            <section id="changes" className="article-changes">
              <h2>What changed</h2>
              {entry.changes.map(({ date, items }) => (
                <div key={date}>
                  <h3>{date}</h3>
                  <ul>
                    {items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ) : null}
        </div>
        {entry.link ? (
          <a
            className="article-visit"
            href={entry.link.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {entry.link.label} <Icon name="arrow" />
          </a>
        ) : null}
      </article>
      <div className="article-end">
        <p>
          Have a thought or something to build together?
          <br />
          <Link href="/about#contact">
            I’d love to hear from you. <Icon name="arrow" />
          </Link>
        </p>
        {next ? (
          <Link className="next-entry" href={`/${next.kind}/${next.slug}`}>
            <span>Up next</span>
            <span>
              {next.title} <Icon name="arrow" />
            </span>
          </Link>
        ) : null}
      </div>
    </main>
  );
}
