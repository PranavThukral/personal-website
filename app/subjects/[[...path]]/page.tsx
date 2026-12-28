import type { Metadata } from "next";
import { MonthCalendar, type CalendarEvent } from "../calendar";
import { notFound } from "next/navigation";
import { Icon } from "../../components/glyph";
import { ScrollRail } from "../../components/scroll-rail";
import winter from "../../../subjects/winter-2027.json";
import { LessonBody } from "../lesson";
import { assessmentDate, CourseOutline, Grading } from "../outline";
import { readerSample } from "../../../subjects/reader-sample";
import {
  currentWeek,
  day,
  dateLabel,
  localDay,
  stamp,
  timeLabel,
  validate,
  type Course,
  type Assessment,
  type Week,
} from "../../../subjects/model";
import "katex/dist/katex.min.css";
import "../subjects.css";

export const metadata: Metadata = { title: "Subjects" };
export const dynamic = "force-dynamic";
const library = validate(winter);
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
  const demo = process.env.SUBJECTS_SAMPLE === "1";
  const scenario =
    demo && typeof query.case === "string" && ["moved", "conflict"].includes(query.case)
      ? query.case
      : "";
  const now = new Date();
  const { courses, term, title } = demo ? readerSample(scenario, now) : library;
  const today = day(now);
  const link = (part = "", anchor = "", assessment = "") => {
    const search = new URLSearchParams();
    if (scenario) search.set("case", scenario);
    if (assessment) search.set("assessment", assessment);
    return "/subjects" + part + (search.size ? "?" + search : "") + (anchor ? "#" + anchor : "");
  };
  const base = (c: Course) => "/" + term + "/" + c.id;
  const outlineLink = (c: Course, anchor = "") => link(base(c) + "/outline", anchor);
  const weekLink = (c: Course, id: string, assessment = "") =>
    c.outline && !c.weeks.find((w) => w.id === id)?.lesson
      ? outlineLink(c, id)
      : link(base(c) + "/" + id, "", assessment);
  function evidence(c: Course) {
    return function Original(key: string, label?: string) {
      const s = c.sources.find((s) => s.id === key)!;
      const href =
        key === c.outline?.source ? outlineLink(c) : s.url || link("/sources", c.id + "-" + key);
      return (
        <a href={href} rel="noreferrer">
          {label ?? s.title}
          {s.url ? " ↗" : ""}
        </a>
      );
    };
  }

  function assessmentLink(c: Course, a: Assessment) {
    if (a.source === c.outline?.source) return outlineLink(c, "assessment-" + a.id);
    const current = currentWeek(c, now);
    const linked = c.weeks.filter((w) => a.weeks.includes(w.id) && (!c.outline || w.lesson));
    const id = current && linked.includes(current) ? current.id : linked[0]?.id;
    return link(base(c) + (id ? "/" + id : ""), "", a.id);
  }
  function frame(body: React.ReactNode, c?: Course) {
    const sources = path.length === 1 && path[0] === "sources";
    const reading = c && path.length === 3;
    return (
      <main
        id="main-content"
        data-color={c ? courses.indexOf(c) % 8 : undefined}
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
              <a className="mobile-course-info" href="#course-info">
                Links &amp; dates ↓
              </a>
            )}
          </nav>
        )}
        {body}
        <footer className="study-footer">{demo ? "Fictional sample" : title} · Toronto time</footer>
      </main>
    );
  }
  if (!path.length) {
    const events: CalendarEvent[] = [];
    for (const [index, c] of courses.entries()) {
      for (const a of c.assessments) {
        const timing = a.timing;
        const start = timing?.start ?? a.due;
        if (!start) continue;
        const event = {
          course: c.code,
          color: index % 8,
          url: assessmentLink(c, a),
        };
        if (timing?.kind === "window") {
          for (const [date, label] of [
            [timing.start, "opens"],
            [timing.end, "ends"],
          ]) {
            events.push({
              ...event,
              date,
              instant: Date.parse(date),
              title: a.title + " window " + label,
              time: "Exam date TBD",
            });
          }
        } else {
          const title =
            timing && "tentative" in timing && timing.tentative
              ? "Tentative · " + a.title
              : a.title;
          events.push({
            ...event,
            date: localDay(start),
            instant: Date.parse(start),
            title: timing?.kind === "starts" ? title + " begins" : title,
            time: timing?.kind === "starts" ? "In class" : timeLabel(start),
          });
        }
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
  if (path[2] === "outline" && c.outline)
    return frame(
      <CourseOutline course={c} outline={c.outline} term={title} courseHref={link(base(c))} />,
      c,
    );
  const ref = evidence(c);
  const current = currentWeek(c, now);
  const selected = c.assessments.find(
    (a) => a.id === query.assessment && (path.length === 2 || a.weeks.includes(path[2])),
  );
  function details(a: Assessment) {
    return (
      <div className="assessment" key={a.id}>
        <h3>
          {a.title} <span>· {assessmentDate(a)}</span>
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
    const available = c.outline ? c.weeks.filter((w) => w.lesson) : c.weeks;
    const featured = current ?? c.weeks.find((week) => week.start > today && !week.break);
    const past = available.filter((item) => item.end < today).reverse();
    const future = available.filter((item) => item.start > today && item !== featured);
    const start = (a: Assessment) => a.timing?.start ?? a.due ?? "";
    const upcoming = c.assessments
      .filter(
        (a) => start(a) && localDay(a.timing?.kind === "window" ? a.timing.end : start(a)) >= today,
      )
      .sort((a, b) => Date.parse(start(a)) - Date.parse(start(b)));
    return frame(
      <>
        <header className="course-heading">
          <h1>{c.code}</h1>
          <span>{c.name}</span>
        </header>
        <div className={"study-grid course-layout" + (c.outline ? " course-summary" : "")}>
          <div className="course-main">
            <section className="current-week">
              <h2>Weekly lessons</h2>
              {featured?.lesson ? (
                <>
                  <a className="open-week" href={weekLink(c, featured.id)}>
                    <strong>{featured.label}</strong>
                    <span>{range(featured)}</span>
                    <Icon name="back" />
                    <span className="week-title">{featured.title}</span>
                  </a>
                  <WeekLinks href={weekLink(c, featured.id)} />
                </>
              ) : c.outline && featured ? (
                <div className="week-plan">
                  <strong>
                    {featured.label} · {range(featured)}
                  </strong>
                  <p>{featured.title}</p>
                  {!featured.break && (
                    <p className="fine">
                      {available.length ? "Lesson not posted yet." : "No lessons posted yet."}
                    </p>
                  )}
                  <a href={outlineLink(c, featured.id)}>View schedule and readings →</a>
                </div>
              ) : (
                <p className="empty-week">No teaching week scheduled today.</p>
              )}
            </section>
            <div>
              {selected && <div className="scope">{details(selected)}</div>}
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
              {c.outline && (
                <>
                  <Grading course={c} outlineHref={outlineLink(c)} />
                  <section className="course-intro">
                    <h2>Course overview</h2>
                    <p>{c.outline.summary}</p>
                    <p className="fine">
                      {title} · <a href={outlineLink(c, "contacts")}>{c.outline.instructor.name}</a>
                    </p>
                  </section>
                </>
              )}
            </div>
          </div>
          <aside id="course-info" className="course-info">
            <nav className="helpful-links" aria-labelledby="helpful">
              <h2 id="helpful">Helpful links</h2>
              {c.outline && <a href={outlineLink(c)}>Course outline</a>}
              {c.helpfulLinks
                ?.filter((key) => key !== c.outline?.source)
                .map((key) => (
                  <div key={key}>{ref(key)}</div>
                ))}
              {!c.outline && !c.helpfulLinks?.length && (
                <a href={link("/sources", c.id)}>Course sources</a>
              )}
            </nav>
            <section id="deadlines">
              <h2>Upcoming dates</h2>
              {!upcoming.length && <p className="fine">No upcoming dates listed.</p>}
              {upcoming.map((a) => (
                <div className="deadline" key={a.id}>
                  <a aria-current={a === selected ? "true" : undefined} href={assessmentLink(c, a)}>
                    <time dateTime={start(a)}>
                      {dateLabel(start(a))}
                      <small>
                        {a.timing?.kind === "window"
                          ? "Window"
                          : new Date(localDay(start(a)) + "T12:00Z").toLocaleDateString("en-CA", {
                              weekday: "short",
                              timeZone: "UTC",
                            })}
                      </small>
                    </time>
                    <strong>{a.title}</strong>
                    <span>
                      {a.timing?.kind === "window" ? (
                        "Through " + dateLabel(a.timing.end) + " · Exact date TBD"
                      ) : a.timing?.kind === "starts" ? (
                        "Starts in class"
                      ) : (
                        <>
                          {a.timing?.tentative && <em>Tentative · </em>}
                          {timeLabel(start(a))}
                          {a.timing?.kind === "test" && " – " + timeLabel(a.timing.end)}
                        </>
                      )}
                    </span>
                  </a>
                  {a.conflict && a !== selected && (
                    <p>
                      {a.conflict.message} {ref(a.conflict.source, a.conflict.pointer)}
                    </p>
                  )}
                </div>
              ))}
            </section>
          </aside>
        </div>
      </>,
      c,
    );
  }
  const w = c.weeks.find((week) => week.id === path[2]) ?? notFound();
  const lesson = w.lesson;
  if (c.outline && !lesson) notFound();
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
