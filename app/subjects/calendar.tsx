"use client";

import { useState } from "react";

export type CalendarEvent = {
  date: string;
  instant: number;
  course: string;
  title: string;
  time: string;
  color: number;
  url: string;
};
const months = new Intl.DateTimeFormat("en-CA", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const dates = new Intl.DateTimeFormat("en-CA", {
  weekday: "long",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const iso = (d: Date) => d.toISOString().slice(0, 10);
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function MonthCalendar({ today, events }: { today: string; events: CalendarEvent[] }) {
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selected, setSelected] = useState<string>();
  const first = new Date(month + "-01T00:00:00Z");
  const dateAt = (offset: number, n: number) =>
    new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + offset, n));
  const lead = (first.getUTCDay() + 6) % 7;
  const weeks = Math.ceil((lead + dateAt(1, 0).getUTCDate()) / 7);
  const byDate = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const list = byDate.get(event.date) ?? [];
    list.push(event);
    byDate.set(event.date, list);
  }
  const active =
    selected ??
    events.find((e) => e.date.startsWith(month) && e.date >= today)?.date ??
    events.find((e) => e.date.startsWith(month))?.date;
  function move(offset: number) {
    setMonth(offset ? iso(dateAt(offset, 1)).slice(0, 7) : today.slice(0, 7));
    setSelected(offset ? undefined : today);
  }
  function cell(n: number) {
    const date = dateAt(0, n),
      key = iso(date);
    const entries = byDate.get(key) ?? [];
    const isToday = key === today;
    const label = dates.format(date);
    return (
      <td
        key={key}
        className={key.startsWith(month) ? "" : "other-month"}
        aria-current={isToday ? "date" : undefined}
      >
        <span className="day-number">{date.getUTCDate()}</span>
        <button
          className="day-tap"
          aria-pressed={active === key}
          aria-label={
            label + ", " + entries.length + (entries.length === 1 ? " deadline" : " deadlines")
          }
          onClick={() => setSelected(key)}
        >
          <span className="day-number">{date.getUTCDate()}</span>
          <span className="dots">
            {entries.map((entry, i) => (
              <i className="course-dot" data-color={entry.color} key={i} />
            ))}
          </span>
        </button>
        {entries.map((entry, i) => {
          const name = entry.course + " · " + entry.title + " · " + label + " · " + entry.time;
          return (
            <a
              className="event"
              href={entry.url}
              key={i}
              title={name}
              aria-label={name}
              data-color={entry.color}
            >
              {entry.title}
            </a>
          );
        })}
      </td>
    );
  }
  return (
    <div className="month">
      <header className="month-head">
        <h1 id="month-name" aria-live="polite">
          {months.format(first)}
        </h1>
        <div className="month-controls">
          <button onClick={() => move(0)}>Today</button>
          {[-1, 1].map((dir) => (
            <button
              key={dir}
              aria-label={dir < 0 ? "Previous month" : "Next month"}
              onClick={() => move(dir)}
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={dir < 0 ? "M12.5 4l-6 6 6 6" : "M7.5 4l6 6-6 6"} />
              </svg>
            </button>
          ))}
        </div>
      </header>
      <table aria-labelledby="month-name">
        <thead>
          <tr>
            {weekdays.map((d) => (
              <th key={d} scope="col">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: weeks }, (_, w) => (
            <tr key={w}>{weekdays.map((_, i) => cell(1 + w * 7 + i - lead))}</tr>
          ))}
        </tbody>
      </table>
      <div className="day-agenda" aria-live="polite">
        {active ? (
          <>
            <strong>{dates.format(new Date(active + "T00:00:00Z"))}</strong>
            {byDate.get(active)?.map((entry, i) => (
              <a href={entry.url} key={i} data-color={entry.color}>
                <i className="course-dot" />
                {entry.course} · {entry.title}
                <span>{entry.time}</span>
              </a>
            )) ?? <p>No deadlines on this day.</p>}
          </>
        ) : (
          <p>No deadlines this month.</p>
        )}
      </div>
    </div>
  );
}
