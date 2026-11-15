import Link from "next/link";
import Image from "next/image";
import { site } from "../portfolio";
import { Icon } from "./glyph";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="wordmark" aria-label="Pranav Thukral, home">
          Pranav Thukral
        </Link>
        <nav aria-label="Contact and social links" className="header-links">
          <a
            className="icon-link"
            href={site.x}
            aria-label="X profile"
            title="X"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="x" />
          </a>
          <a
            className="icon-link"
            href={site.linkedin}
            aria-label="LinkedIn profile"
            title="LinkedIn"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="linkedin" />
          </a>
          <a
            className="icon-link"
            href={`mailto:${site.email}`}
            aria-label="Email Pranav Thukral"
            title="Email"
          >
            <Icon name="mail" />
          </a>
          <a
            className="icon-link github-avatar-link"
            href={site.github}
            aria-label="GitHub profile"
            title="GitHub"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="github-avatar"
              src={site.avatar}
              width={32}
              height={32}
              sizes="32px"
              alt=""
            />
          </a>
        </nav>
      </div>
    </header>
  );
}
