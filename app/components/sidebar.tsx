"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "../portfolio";
import { GuitarGoose } from "./guitar-goose";
import { Icon } from "./glyph";

export function Sidebar() {
  const path = usePathname();
  if (path === "/subjects" || path.startsWith("/subjects/")) return null;
  return (
    <aside className="sidebar" aria-label="About Pranav Thukral">
      <GuitarGoose />
      <div className="intro-copy">
        <Link
          href="/"
          className="greeting"
          aria-label="Hey, I’m Pranav Thukral. Home"
        >
          Hey, I’m{" "}
          <em>
            Pranav
            <svg viewBox="0 0 232 17" aria-hidden="true">
              <path d="M3 14Q84 -2 228 5Q230 6 226 7Q119 4 24 15Q0 18 3 14Z" />
            </svg>
          </em>
          .
        </Link>
        <p>
          I study computer science at <strong>Waterloo</strong> and business at{" "}
          <strong>Laurier</strong>. I&nbsp;like building where the two meet,
          from AI tools and evaluations to products people use.
        </p>
        <p>
          Lately, I’ve been{" "}
          <Link href="/projects/bankingbench">writing bugs on purpose</Link> to
          see which ones my tests miss.
        </p>
        <p>Off the clock, I play guitar and competitive badminton.</p>
      </div>
      <div className="side-contact">
        <Link href="/about#contact" className="text-link">
          Reach out <Icon name="arrow" />
        </Link>
        <nav className="social-links" aria-label="Contact and social links">
          <a href={`mailto:${site.email}`} aria-label="Email" title="Email">
            <Icon name="mail" />
          </a>
          <a href={site.github} aria-label="GitHub" title="GitHub">
            <Icon name="github" />
          </a>
          <a href={site.linkedin} aria-label="LinkedIn" title="LinkedIn">
            <Icon name="linkedin" />
          </a>
          <a href={site.x} aria-label="X" title="X">
            <Icon name="x" />
          </a>
        </nav>
      </div>
    </aside>
  );
}
