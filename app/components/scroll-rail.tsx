"use client";

import { useEffect, useState } from "react";

type RailItem = { id: string; label: string };

export function ScrollRail({ items }: { items: RailItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const sections = items
      .map((item) => ({ ...item, element: document.getElementById(item.id) }))
      .filter((item) => item.element);
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = Math.min(240, window.innerHeight * 0.32);
      let current = sections[0]?.id ?? "";
      for (const section of sections) {
        if (section.element!.getBoundingClientRect().top <= line)
          current = section.id;
      }
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 4
      )
        current = sections.at(-1)?.id ?? current;
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  return (
    <nav className="section-rail" aria-label="Page sections">
      <ol>
        {items.map((item) => (
          <li key={item.id}>
            <a
              className="rail-link"
              href={`#${item.id}`}
              aria-label={item.label}
              aria-current={active === item.id ? "location" : undefined}
            >
              <span className="rail-label" aria-hidden="true">
                {item.label}
              </span>
              <span className="rail-tick" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
