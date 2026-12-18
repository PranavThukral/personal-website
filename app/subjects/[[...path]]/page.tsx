import type { Metadata } from "next";
import { MonthCalendar, type CalendarEvent } from "../calendar";
import { notFound } from "next/navigation";
import { Icon } from "../../components/glyph";
import { ScrollRail } from "../../components/scroll-rail";
import { directory, privateLibrary } from "../access";
import { LessonBody } from "../lesson";
import { readerSample } from "../../../subjects/reader-sample";
import {
  currentWeek,
  day,
  dateLabel,
  localDay,
  stamp,
  timeLabel,
  type Course,
  type Assessment,
  type Week,
} from "../../../subjects/model";
import "katex/dist/katex.min.css";
import "../subjects.css";

export const metadata: Metadata = { title: "Subjects", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
function Heading({ label, title, detail }: { label: string; title: string; detail: string }) {
  return (
    <header className="article-heading">
      <p className="article-category">{label}</p>
      <h1>{title}</h1>
      <p>{detail}</p>
    </header>
  );
}
function range(w: Week) {
  return dateLabel(w.start) + " – " + dateLabel(w.end);
}
function WeekLinks({ href = "" }: { href?: string }) {
  return (
    <nav className="week-links" aria-label="Week sections">
      <a href={href + "#questions"}>Questions only</a>
      <a href={href + "#sample"}>Sample quiz</a>
      <a href={href + "#quizzes"}>Quizzes</a>
    </nav>
  );
}
function due(a: Assessment) {
  return a.due ? dateLabel(a.due, true) + " · " + timeLabel(a.due) : "Date unknown";
}
function Scope({ a }: { a: Assessment }) {
  return a.coverage ? (
    <>
      {a.coverage.confirmed.length
        ? "Confirmed · " + a.coverage.confirmed.join(", ")
        : "Coverage unknown"}
      {!!a.coverage.later.length && <span>Later · {a.coverage.later.join(", ")}</span>}
    </>
  ) : (
    "Coverage unknown"
  );
}
export default async function Subjects({ params, searchParams }: Props) {
  const { path = [] } = await params;
  const query = await searchParams;
  const demo = !directory;
  const scenario =
    demo && typeof query.case === "string" && ["moved", "conflict"].includes(query.case)
      ? query.case
      : "";
  const now = new Date();
  let lib;
  try {
    lib = demo ? readerSample(scenario, now) : await privateLibrary();
  } catch {
    return (
      <main className="article-main subjects" id="main-content">
        <h1>Reader unavailable</h1>
        <p>Check the lesson data and reader configuration.</p>
      </main>
    );
  }
  if (!lib)
    return (
      <main className="article-main subjects" id="main-content">
        <Heading label="Private reader" title="Subjects" detail="Sign in to read your courses." />
        <form className="sign-in" action="/subjects/session" method="post">
          <label htmlFor="reader-key">Reader key</label>
          <input
            id="reader-key"
            name="key"
            type="password"
            autoComplete="current-password"
            required
          />
          <button>Sign in</button>
          {query.invalid && <p role="alert">Check your reader key and try again.</p>}
        </form>
      </main>
    );
  const { courses, term, title } = lib;
  const today = day(now);
  const link = (part = "", anchor = "", assessment = "") => {
    const search = new URLSearchParams();
    if (scenario) search.set("case", scenario);
    if (assessment) search.set("assessment", assessment);
    return "/subjects" + part + (search.size ? "?" + search : "") + (anchor ? "#" + anchor : "");
  };
  const base = (c: Course) => "/" + term + "/" + c.id;
  const weekLink = (c: Course, id: string, assessment = "") =>
    link(base(c) + "/" + id, "", assessment);
  function evidence(c: Course) {
    return function Original(key: string, label?: string) {
      const s = c.sources.find((s) => s.id === key)!;
      const href = s.url || link("/sources", c.id + "-" + key);
      return (
        <a href={href} rel="noreferrer">
          {label ?? s.title}
          {s.url ? " ↗" : ""}
        </a>
      );
    };
  }

  function assessmentLink(c: Course, a: Assessment) {
    const current = currentWeek(c, now);
    const id = current && a.weeks.includes(current.id) ? current.id : a.weeks[0];
    return link(base(c) + (id ? "/" + id : ""), "", a.id);
  }
  function frame(body: React.ReactNode, c?: Course) {
    const sources = path.length === 1 && path[0] === "sources";
    const reading = c && path.length === 3;
    return (
      <main
        id="main-content"
        className={"subjects " + (sources || reading ? "article-main" : "study-main")}
      >
        {(c || sources) && (
          <nav className="article-nav" aria-label="Study navigation">
            <a href={reading ? link(base(c)) : link()}>
              <Icon name="back" />
              {reading ? c.code : "Subjects"}
            </a>
            {reading && <span>{c.name}</span>}
            {c && !reading && (
              <a className="mobile-deadlines" href="#deadlines">
                Deadlines ↓
              </a>
            )}
          </nav>
        )}
        {body}
        <footer className="study-footer">
          <span>{demo ? "Fictional sample" : title} · Toronto time</span>
          {!demo && (
            <form action="/subjects/session" method="post">
              <button name="logout">Sign out</button>
            </form>
          )}
        </footer>
      </main>
    );
  }
  if (!path.length) {
    const events: CalendarEvent[] = [];
    for (const [index, c] of courses.entries()) {
      for (const a of c.assessments) {
        if (!a.due) continue;
        events.push({
          course: c.code,
          title: a.title,
          color: index % 8,
          date: localDay(a.due),
          instant: Date.parse(a.due),
          time: timeLabel(a.due),
          url: assessmentLink(c, a),
        });
      }
    }
    return frame(
      <div className="study-grid overview">
        <MonthCalendar
          today={today}
          events={events.sort((a, b) => a.date.localeCompare(b.date) || a.instant - b.instant)}
        />
        <nav className="course-list" aria-labelledby="courses">
          <h2 id="courses">Courses</h2>
          {courses.map((c, i) => (
            <a key={c.id} href={link(base(c))} data-color={i % 8}>
              <i className="course-dot" />
              <div>
                <strong>{c.code}</strong>
                <span>{c.name}</span>
              </div>
              <Icon name="back" />
            </a>
          ))}
        </nav>
      </div>,
    );
  }
  if (path.length === 1 && path[0] === "sources")
    return frame(
      <>
        <Heading
          label={demo ? "Fictional sample" : title}
          title="Course sources"
          detail="Notes and original materials"
        />
        {courses.map((c) => (
          <section id={c.id} key={c.id}>
            <h2>
              <a href={link(base(c))}>{c.code}</a>
            </h2>
            {c.sources.map((s) => (
              <div className="record" key={s.id} id={c.id + "-" + s.id}>
                <strong>{s.title}</strong>
                {s.url && (
                  <>
                    {" "}
                    ·{" "}
                    <a href={s.url} rel="noreferrer">
                      Open original ↗
                    </a>
                  </>
                )}
                {s.evidence && <p>{s.evidence}</p>}
              </div>
            ))}
          </section>
        ))}
      </>,
    );

  const c = courses.find((item) => term === path[0] && item.id === path[1]) ?? notFound();
  if (path.length > 3) notFound();
  const ref = evidence(c);
  const current = currentWeek(c, now);
  const selected = c.assessments.find(
    (a) => a.id === query.assessment && (path.length === 2 || a.weeks.includes(path[2])),
  );
  function details(a: Assessment) {
    return (
      <div className="assessment" key={a.id}>
        <h3>
          {a.title} <span>· {due(a)}</span>
        </h3>
        <p className="scope-lines">
          <Scope a={a} />
        </p>
        <p className="fine">
          {ref(a.source, a.pointer)}
          {a.coverage && a.coverage.source !== a.source && (
            <> · {ref(a.coverage.source, a.coverage.pointer)}</>
          )}
        </p>
        {a.conflict && (
          <p>
            {a.conflict.message} {ref(a.conflict.source, a.conflict.pointer)}
          </p>
        )}
        {(a.release || a.close) && (
          <p className="fine">
            {a.release && "Released " + stamp(a.release)} {a.close && "Closes " + stamp(a.close)}
          </p>
        )}
        {a.weeks.length > 1 && (
          <p className="fine">
            Study weeks{" "}
            {a.weeks.map((id) => (
              <a key={id} href={weekLink(c, id, a.id)}>
                {" "}
                {c.weeks.find((item) => item.id === id)?.label}{" "}
              </a>
            ))}
          </p>
        )}
      </div>
    );
  }
  if (path.length === 2) {
    const past = c.weeks.filter((item) => item.end < today).reverse();
    const future = c.weeks.filter((item) => item.start > today);
    const upcoming = c.assessments
      .filter((a) => a.due && localDay(a.due) >= today)
      .sort((a, b) => Date.parse(a.due!) - Date.parse(b.due!));
    return frame(
      <>
        <header className="course-heading" data-color={courses.indexOf(c) % 8}>
          <h1>
            <i className="course-dot" />
            {c.code}
          </h1>
          <span>{c.name}</span>
        </header>
        <div className="study-grid course-layout">
          <div>
            {selected && <div className="scope">{details(selected)}</div>}
            <section className="current-week">
              <h2>Current week</h2>
              {current ? (
                <>
                  <a className="open-week" href={weekLink(c, current.id)}>
                    <strong>{current.label}</strong>
                    <span>{range(current)}</span>
                    <Icon name="back" />
                    <span className="week-title">{current.title}</span>
                  </a>
                  {current.lesson && <WeekLinks href={weekLink(c, current.id)} />}
                </>
              ) : (
                <p className="empty-week">No teaching week scheduled today.</p>
              )}
            </section>
            {!!past.length && (
              <section id="past">
                <h2>Past weeks</h2>
                {past.map((item) => (
                  <a href={weekLink(c, item.id)} key={item.id}>
                    <strong>{item.label}</strong>
                    <span>{item.title}</span>
                    <small>{range(item)}</small>
                  </a>
                ))}
              </section>
            )}
            {!!future.length && (
              <details className="later-weeks">
                <summary>Upcoming weeks</summary>
                {future.map((item) => (
                  <a key={item.id} href={weekLink(c, item.id)}>
                    {item.label} · {item.title} · {range(item)}
                  </a>
                ))}
              </details>
            )}
          </div>
          <aside id="deadlines" className="deadlines">
            <h2>Upcoming deadlines</h2>
            {!upcoming.length && <p className="fine">No upcoming dates listed.</p>}
            {upcoming.map((a) => (
              <div className="deadline" key={a.id}>
                <a aria-current={a === selected ? "true" : undefined} href={assessmentLink(c, a)}>
                  <strong>{a.title}</strong>
                  <span>{due(a)}</span>
                </a>
                {a.conflict && a !== selected && (
                  <p>
                    {a.conflict.message} {ref(a.conflict.source, a.conflict.pointer)}
                  </p>
                )}
              </div>
            ))}
          </aside>
        </div>
      </>,
      c,
    );
  }
  const w = c.weeks.find((week) => week.id === path[2]) ?? notFound();
  const lesson = w.lesson;
  const index = c.weeks.indexOf(w);
  const quizzes = c.assessments.filter(
    (a) => a.weeks.includes(w.id) && /\bquiz(?:zes)?\b/i.test(a.title),
  );
  const items = [
    { id: "week", label: w.label },
    ...(lesson?.topics.flatMap((t, i) => [
      { id: "topic-" + t.id, label: t.title },
      { id: i ? "practice-" + t.id : "practice", label: t.title + " questions" },
    ]) ?? []),
    ...(lesson ? [{ id: "sample", label: "Sample quiz" }] : []),
    { id: "quizzes", label: "Quizzes" },
  ];
  return frame(
    <article className="week-reading" id="week">
      {lesson && <ScrollRail items={items} />}
      <header className="week-head">
        <h1>{w.label}</h1>
        <span>{range(w)}</span>
        {lesson && (
          <details className="week-contents">
            <summary>Contents</summary>
            <nav aria-label="Lesson contents">
              {items.slice(1).map(({ id, label }) => (
                <a key={id} href={"#" + id}>
                  {label}
                </a>
              ))}
            </nav>
          </details>
        )}
      </header>
      {lesson && <WeekLinks />}
      {lesson && (
        <div id="questions" tabIndex={-1}>
          <h2>Questions only</h2>
          <a href="#week">Full week ↑</a>
        </div>
      )}
      {selected && <div className="scope">{details(selected)}</div>}
      {quizzes
        .filter((q) => q !== selected && q.conflict)
        .map((q) => (
          <p className="notice" key={q.id}>
            {q.title} · {q.conflict!.message} {ref(q.conflict!.source, q.conflict!.pointer)}
          </p>
        ))}
      {w.warning && <p className="notice">{w.warning}</p>}
      {lesson ? (
        <>
          <LessonBody
            code={c.code}
            lesson={lesson}
            evidence={ref}
            later={quizzes[0]?.coverage?.later ?? []}
          />
          {w.reading && <p className="reading">Reading · {ref(w.source, w.reading)}</p>}
        </>
      ) : (
        <p className="empty-week">
          {w.break ? "No classes scheduled." : w.title + " · No lesson available yet."}{" "}
          {ref(w.source)}
        </p>
      )}
      <section id="quizzes">
        <h2>Quizzes</h2>
        {quizzes.length ? quizzes.map(details) : <p>No quizzes listed for this week.</p>}
      </section>
      <nav className="week-turn" aria-label="Weeks">
        {c.weeks[index - 1] && (
          <a href={weekLink(c, c.weeks[index - 1].id)}>← {c.weeks[index - 1].label}</a>
        )}
        <a href={link(base(c))}>All weeks</a>
        {c.weeks[index + 1] && (
          <a href={weekLink(c, c.weeks[index + 1].id)}>{c.weeks[index + 1].label} →</a>
        )}
      </nav>
    </article>,
    c,
  );
}
