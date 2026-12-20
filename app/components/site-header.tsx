"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { site } from "../portfolio";
import { Icon } from "./glyph";

const pages = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (path !== "/") return;
    // Preserve links shared before these sections had their own pages.
    function followSection() {
      const { hash } = window.location;
      if (hash === "#about") router.replace("/about");
      if (hash === "#contact") router.replace("/about#contact");
    }
    followSection();
    window.addEventListener("hashchange", followSection);
    return () => window.removeEventListener("hashchange", followSection);
  }, [path, router]);
  const article = path.startsWith("/projects/") || path.startsWith("/work/");
  const current = article ? "/" : path;
  return (
    <header className="site-header">
      <nav aria-label="Main" className="header-links">
        {/* Phones hide the sidebar on articles, so its greeting moves here. */}
        {article && (
          <Link href="/" className="header-name">
            Pranav Thukral
          </Link>
        )}
        {pages.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={
              href === current
                ? href === path
                  ? "page"
                  : "location"
                : undefined
            }
          >
            {label}
          </Link>
        ))}
        {path.split("/")[1] === "subjects" && (
          <Link
            prefetch={false}
            href="/subjects"
            aria-current={path === "/subjects" ? "page" : "location"}
          >
            Subjects
          </Link>
        )}
        <a
          className="text-link"
          href={site.resume}
          target="_blank"
          rel="noopener noreferrer"
        >
          Résumé <Icon name="arrow" />
        </a>
      </nav>
    </header>
  );
}
