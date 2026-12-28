import { ScrollRail } from "../components/scroll-rail";
import {
  dateLabel,
  timeLabel,
  type Assessment,
  type Course,
  type Outline,
} from "../../subjects/model";

export function assessmentDate(a: Assessment) {
  const t = a.timing;
  if (!t) return a.due ? dateLabel(a.due, true) + " · " + timeLabel(a.due) : "Date unknown";
  if (t.kind === "starts") return "Starts " + dateLabel(t.start, true);
  if (t.kind === "window")
    return dateLabel(t.start) + " – " + dateLabel(t.end) + " · Exact date TBD";
  const start =
    (t.tentative ? "Tentative · " : "") + dateLabel(t.start, true) + " · " + timeLabel(t.start);
  if (t.kind === "quiz") return start + " · " + t.minutes + " min";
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

function TableHead({ labels }: { labels: [string, string, string] }) {
  return (
    <thead>
      <tr>
        {labels.map((label) => (
          <th scope="col" key={label}>
            {label}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export function Grading({ course, outlineHref }: { course: Course; outlineHref?: string }) {
  const rows = course.assessments.filter(
    (a) =>
      a.source === course.outline?.source &&
      a.timing?.kind !== "quiz" &&
      (!outlineHref || a.weight !== undefined),
  );
  if (!rows.length) return null;
  return (
    <section id="grading">
      <h2>Grading</h2>
      {!outlineHref && <p>{course.outline?.assessmentNote}</p>}
      <table className="course-table grades" aria-label="Assessment weights">
        <TableHead labels={["Assessment", "Weight", outlineHref ? "When" : "Details"]} />
        <tbody>
          {rows.map((a) => (
            <tr className="outline-assessment" key={a.id} id={"assessment-" + a.id}>
              <th scope="row">
                {outlineHref ? (
                  <a href={outlineHref + "#assessment-" + a.id}>{a.title}</a>
                ) : (
                  a.title
                )}
              </th>
              <td className="weight">
                {a.weight !== undefined ? a.weight + "%" : <small>{a.weightNote ?? "—"}</small>}
              </td>
              <td>
                {outlineHref ? (
                  a.timing || a.due ? (
                    <ShortDate assessment={a} />
                  ) : (
                    (a.scheduleLabel ?? "To be announced")
                  )
                ) : (
                  <>
                    {(a.due || a.timing) && (
                      <strong>
                        {assessmentDate(a)}
                        {a.timing?.kind === "window" && " · " + a.timing.minutes + " minutes"}
                      </strong>
                    )}
                    {a.coverage && <p>{a.coverage.confirmed.join(" · ")}</p>}
                    {a.note && <p>{a.note}</p>}
                    {a.conflict && <p className="date-warning">{a.conflict.message}</p>}
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function ShortDate({ assessment: a }: { assessment: Assessment }) {
  const t = a.timing;
  if (t?.kind === "window")
    return (
      <>
        {dateLabel(t.start)}–{dateLabel(t.end)} <small>Exact date TBD</small>
      </>
    );
  return (
    <>
      {dateLabel(t?.start ?? a.due!)}
      {t && "tentative" in t && t.tentative && <small>Tentative</small>}
    </>
  );
}

function Schedule({ course, courseHref }: { course: Course; courseHref: string }) {
  return (
    <table className="course-table schedule" aria-label="Weekly topics and readings">
      <TableHead labels={["Week & dates", "Topic", "Reading"]} />
      {course.weeks.map((w, i) => {
        const dates =
          dateLabel(w.start) +
          "–" +
          (w.start.slice(0, 7) === w.end.slice(0, 7) ? Number(w.end.slice(-2)) : dateLabel(w.end));
        const sessions = w.sessions?.length
          ? w.sessions
          : [{ dates, topic: w.title, reading: w.reading, url: undefined }];
        return (
          <tbody key={w.id} id={w.id} className="outline-week">
            {w.part && w.part !== course.weeks[i - 1]?.part && (
              <tr className="part">
                <th colSpan={3} scope="rowgroup">
                  {w.part}
                </th>
              </tr>
            )}
            {sessions.map((s, j) => (
              <tr key={s.dates} className="outline-session">
                <th scope="row">
                  {j === 0 &&
                    (w.lesson ? <a href={courseHref + "/" + w.id}>{w.label} →</a> : w.label)}
                  <small>{s.dates}</small>
                </th>
                <td>{s.topic}</td>
                <td>
                  {s.url ? (
                    <a href={s.url} rel="noreferrer">
                      {s.reading} ↗
                    </a>
                  ) : (
                    (s.reading ?? "—")
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        );
      })}
    </table>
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
      <Grading course={course} />
      {!!quizzes.length && (
        <section id="quizzes">
          <h2>Quizzes</h2>
          {outline.quizNote && <p>{outline.quizNote}</p>}
          <table className="course-table quiz-plan" aria-label="Quiz dates and expected coverage">
            <TableHead labels={["Quiz", "Date & time", "Expected coverage"]} />
            <tbody>
              {quizzes.map((quiz) => (
                <tr className="outline-assessment" key={quiz.id} id={"assessment-" + quiz.id}>
                  <th scope="row">{quiz.title}</th>
                  <td>
                    {quiz.timing?.kind === "quiz" && (
                      <>
                        {dateLabel(quiz.timing.start, true)}
                        <small>
                          {timeLabel(quiz.timing.start)} · {quiz.timing.minutes} min
                          {quiz.timing.tentative && " · Tentative"}
                        </small>
                      </>
                    )}
                  </td>
                  <td>
                    {quiz.weeks.map((id) => {
                      const week = course.weeks.find((w) => w.id === id)!;
                      return (
                        <div key={id}>
                          <a href={"#" + id}>
                            {week.label}
                            {week.reading && " · " + week.reading}
                          </a>
                          <p>{week.title}</p>
                        </div>
                      );
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      <section id="schedule">
        <h2>Schedule</h2>
        <p>{outline.scheduleNote}</p>
        <Schedule course={course} courseHref={courseHref} />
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
        {outline.lectures && (
          <table className="course-table lectures" aria-label="Lecture sections">
            <TableHead labels={["Section & room", "Lecture time", "Instructor"]} />
            <tbody>
              {outline.lectures.map((lecture) => (
                <tr key={lecture.section}>
                  <th scope="row">
                    {lecture.section}
                    <small>{lecture.room}</small>
                  </th>
                  <td>{lecture.time}</td>
                  <td>
                    {lecture.name}
                    <small>
                      <a href={"mailto:" + lecture.email}>{lecture.email}</a>
                    </small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <nav className="week-turn" aria-label="Outline navigation">
        <a href={courseHref}>← {course.code}</a>
        <a href="#outline">Back to top ↑</a>
      </nav>
    </article>
  );
}
