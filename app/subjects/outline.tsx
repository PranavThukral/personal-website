import { ScrollRail } from "../components/scroll-rail";
import {
  dateLabel,
  timeLabel,
  type Assessment,
  type Course,
  type Outline,
} from "../../subjects/model";

export function assessmentDate(a: Assessment, compact = false) {
  const t = a.timing;
  if (!t) return a.due ? dateLabel(a.due, true) + " · " + timeLabel(a.due) : "Date unknown";
  if (t.kind === "starts") return "Starts " + dateLabel(t.start, true);
  if (t.kind === "window")
    return dateLabel(t.start) + " – " + dateLabel(t.end) + " · Exact date TBD";
  const start =
    (t.tentative ? "Tentative · " : "") + dateLabel(t.start, true) + " · " + timeLabel(t.start);
  if (t.kind === "quiz") return compact ? start : start + " · " + t.minutes + " min";
  return start + " – " + timeLabel(t.end);
}

const sections = [
  { id: "grading", label: "Grading" },
  { id: "schedule", label: "Schedule" },
  { id: "coursework", label: "Coursework" },
  { id: "resources", label: "Course links" },
  { id: "policies", label: "Policies" },
  { id: "contacts", label: "Contacts" },
];

function OutlineLinks({ items }: { items: typeof sections }) {
  return (
    <nav className="outline-links" aria-label="Course outline sections">
      {items.map(({ id, label }) => (
        <a href={"#" + id} key={id}>
          {label}
        </a>
      ))}
    </nav>
  );
}

function Resources({ course, outline }: { course: Course; outline: Outline }) {
  return (
    <dl className="outline-notes">
      {outline.resources.map((id) => {
        const r = course.sources.find((source) => source.id === id)!;
        return (
          <div key={id}>
            <dt>
              {r.url ? (
                <a href={r.url} rel="noreferrer">
                  {r.title} ↗
                </a>
              ) : (
                r.title
              )}
            </dt>
            <dd>{r.evidence}</dd>
          </div>
        );
      })}
    </dl>
  );
}

function Notes({ notes }: { notes: Outline["policies"] }) {
  return (
    <dl className="outline-notes">
      {notes.map(({ label, detail, email }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {detail}
            {email && (
              <>
                {" "}
                <a href={"mailto:" + email}>{email}</a>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function CourseOutline({
  course,
  outline,
  term,
  courseHref,
}: {
  course: Course;
  outline: Outline;
  term: string;
  courseHref: string;
}) {
  const teacher = outline.instructor;
  const original = course.sources.find((s) => s.id === outline.source);
  const assessments = course.assessments.filter((a) => a.source === outline.source);
  const quizzes = assessments.filter((a) => a.timing?.kind === "quiz");
  const items = [...sections];
  if (quizzes.length) items.splice(1, 0, { id: "quizzes", label: "Quizzes" });
  return (
    <article className="course-outline" id="outline">
      <ScrollRail items={[{ id: "outline", label: "Course outline" }, ...items]} />
      <header>
        <p className="fine">
          {term} · {course.institution}
        </p>
        <h1>Course outline</h1>
        <p>{outline.summary}</p>
        <a href="#contacts">{teacher.name}</a>
        {original?.url && (
          <>
            {" "}
            ·{" "}
            <a href={original.url} rel="noreferrer">
              {original.title} ↗
            </a>
          </>
        )}
      </header>
      <OutlineLinks items={items} />
      <section id="grading">
        <h2>Grading</h2>
        <p>{outline.assessmentNote}</p>
        {assessments
          .filter((a) => a.timing?.kind !== "quiz")
          .map((a) => (
            <div className="outline-assessment" key={a.id} id={"assessment-" + a.id}>
              <h3>
                {a.title}
                {a.weight !== undefined && <span>{a.weight}%</span>}
              </h3>
              {(a.due || a.timing) && (
                <p>
                  {assessmentDate(a)}
                  {a.timing?.kind === "window" && " · " + a.timing.minutes + " minutes"}
                </p>
              )}
              {a.coverage && <p className="fine">{a.coverage.confirmed.join(" · ")}</p>}
              {a.note && <p>{a.note}</p>}
              {a.conflict && <p>{a.conflict.message}</p>}
            </div>
          ))}
      </section>
      {!!quizzes.length && (
        <section id="quizzes">
          <h2>Quizzes</h2>
          {outline.quizNote && <p>{outline.quizNote}</p>}
          {quizzes.map((quiz) => (
            <div className="outline-assessment" key={quiz.id} id={"assessment-" + quiz.id}>
              <h3>{quiz.title}</h3>
              <p>{assessmentDate(quiz)}</p>
              {quiz.weeks.map((id) => {
                const week = course.weeks.find((w) => w.id === id)!;
                return (
                  <p key={id}>
                    Expected ·{" "}
                    <a href={"#" + id}>
                      {week.label}
                      {week.reading && " · " + week.reading}
                    </a>
                    {" · "}
                    {week.title}
                  </p>
                );
              })}
            </div>
          ))}
        </section>
      )}
      <section id="schedule">
        <h2>Schedule</h2>
        <p>{outline.scheduleNote}</p>
        {course.weeks.map((w, i) => (
          <div key={w.id} id={w.id} className="outline-week">
            {w.part && w.part !== course.weeks[i - 1]?.part && <h3>{w.part}</h3>}
            <div className="outline-week-label">
              {w.lesson ? <a href={courseHref + "/" + w.id}>{w.label} →</a> : w.label}
            </div>
            {w.sessions?.length ? (
              w.sessions.map((s) => (
                <div key={s.dates} className="outline-session">
                  <span>{s.dates}</span>
                  <strong>{s.topic}</strong>
                  {s.reading &&
                    (s.url ? (
                      <a href={s.url} rel="noreferrer">
                        {s.reading} ↗
                      </a>
                    ) : (
                      <span>{s.reading}</span>
                    ))}
                </div>
              ))
            ) : (
              <div className="outline-session">
                <span>
                  {dateLabel(w.start)}–
                  {w.start.slice(0, 7) === w.end.slice(0, 7)
                    ? Number(w.end.slice(-2))
                    : dateLabel(w.end)}
                </span>
                <strong>{w.title}</strong>
                <span>{w.reading}</span>
              </div>
            )}
          </div>
        ))}
      </section>
      <section id="coursework">
        <h2>Coursework</h2>
        <Notes notes={outline.coursework} />
      </section>
      <section id="resources">
        <h2>Course links</h2>
        <p>{outline.textbook}</p>
        <Resources course={course} outline={outline} />
      </section>
      <section id="policies">
        <h2>Policies</h2>
        <Notes notes={outline.policies} />
      </section>
      <section id="contacts">
        <h2>Contacts</h2>
        <Notes
          notes={[
            {
              label: teacher.name,
              detail: [teacher.office, teacher.hours].filter(Boolean).join(" · "),
              email: teacher.email,
            },
            ...outline.support,
          ]}
        />
      </section>
      <nav className="week-turn" aria-label="Outline navigation">
        <a href={courseHref}>← {course.code}</a>
        <a href="#outline">Back to top ↑</a>
      </nav>
    </article>
  );
}
