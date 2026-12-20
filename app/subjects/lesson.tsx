import { fragments, type Lesson, type Question } from "../../subjects/model";
import { Copy } from "./copy";

export type Evidence = (id: string, title?: string) => React.ReactNode;
function Rich({ body }: { body: string }) {
  return fragments(body).map((part, i) => {
    if ("html" in part && part.html)
      return (
        <span
          key={i}
          className={part.display ? "equation" : undefined}
          dangerouslySetInnerHTML={{ __html: part.html }}
        />
      );
    if ("code" in part)
      return (
        <code className="code-block" key={i}>
          {part.code}
        </code>
      );
    return part.plain;
  });
}
function Solution({ q }: { q: Question }) {
  return (
    <details className="answer">
      <summary>
        Worked solution <span>· Generated</span>
      </summary>
      <p>
        <Rich body={q.solution} />
      </p>
    </details>
  );
}
export function LessonBody({
  lesson,
  code,
  evidence,
  later,
}: {
  lesson: Lesson;
  code: string;
  evidence: Evidence;
  later: string[];
}) {
  function question(q: Question, i: number, quiz: boolean) {
    const topic = lesson.topics.find((t) => t.id === q.topic)!;
    const context = [code, topic.title, topic.definition, q.prompt, q.kind + " · " + q.pointer]
      .join("\n\n")
      .replace(/(?:\b[a-z][\w+.-]*:\/\/|www\.)\S+/gi, "[link omitted]");
    return (
      <div className="problem" key={i}>
        <p className="fine">
          {q.kind} · {evidence(q.source, q.pointer)}
        </p>
        <p>
          <strong>{i + 1}. </strong>
          <Rich body={q.prompt} />
        </p>
        <div className="actions">
          <Copy context={context} />
          <a href={"#topic-" + topic.id} aria-label={"Back to " + topic.title.toLowerCase()}>
            Explanation ↑
          </a>
        </div>
        {!quiz && <Solution q={q} />}
      </div>
    );
  }
  return (
    <div className="article-body">
      {lesson.focus && (
        <div className="explanation week-focus">
          <p>
            <Rich body={lesson.focus.body} />
          </p>
          <p className="fine">{evidence(lesson.focus.source, lesson.focus.pointer)}</p>
        </div>
      )}
      {lesson.topics.map((t, i) => (
        <section id={"topic-" + t.id} key={t.id}>
          <h2>
            {t.title}
            {later.includes(t.title) && <span className="later-label">Later material</span>}
          </h2>
          <div className="explanation">
            <p className="fine">{evidence(t.source, t.pointer)}</p>
            <p>
              <Rich body={t.intuition} />
            </p>
            <p>
              <strong>Definition. </strong>
              <Rich body={t.definition} />
            </p>
            <p>
              <strong>Worked example. </strong>
              <Rich body={t.example} />
            </p>
            <p>
              <strong>Common mistake. </strong>
              <Rich body={t.mistake} />
            </p>
          </div>
          <h3 id={i === 0 ? "practice" : "practice-" + t.id}>
            {t.exercises.every((q) => q.kind === "Assigned")
              ? "Textbook questions"
              : "Practice questions"}
          </h3>
          {t.exercises.map((q, j) => question(q, j, false))}
        </section>
      ))}
      <section id="sample">
        <h2>Sample quiz</h2>
        <p>
          {lesson.sampleSource
            ? evidence(lesson.sampleSource, "Instructor sample")
            : (lesson.sampleNote ?? "No instructor sample listed.")}
          {lesson.quiz.some((q) => q.kind === "Original practice") &&
            " These original questions do not establish quiz coverage."}
        </p>
        {lesson.quiz.map((q, j) => question(q, j, true))}
        {!!lesson.quiz.length && (
          <details className="answer quiz-answers">
            <summary>
              Worked solutions <span>· Generated</span>
            </summary>
            {lesson.quiz.map((q, i) => (
              <p key={i}>
                <strong>{i + 1}. </strong>
                <Rich body={q.solution} />
              </p>
            ))}
          </details>
        )}
      </section>
    </div>
  );
}
