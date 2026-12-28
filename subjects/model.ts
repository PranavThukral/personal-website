import { z } from "zod";
import katex from "katex";

export const zone = "America/Toronto";
export const day = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
export const localDay = (s: string) => (s.length === 10 ? s : day(new Date(s)));
export function dateLabel(s: string, weekday = false) {
  return new Date(localDay(s) + "T12:00:00Z").toLocaleDateString("en-CA", {
    timeZone: zone,
    weekday: weekday ? "long" : undefined,
    month: "short",
    day: "numeric",
  });
}
export function timeLabel(s: string) {
  return s.length === 10
    ? "Time unknown"
    : new Date(s).toLocaleTimeString("en-CA", {
        timeZone: zone,
        hour: "numeric",
        minute: "2-digit",
      });
}
export const stamp = (s: string) => dateLabel(s) + ", " + timeLabel(s);
export const id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(100);
const text = z.string().trim().min(1).max(12000);
export const moment = z.iso.datetime({ offset: true });
export const date = z.union([z.iso.date(), moment]);
export const url = z.url({ protocol: /^https$/ }).refine((value) => {
  const u = new URL(value);
  return (
    !u.username && !u.password && !/token|secret|signature|password|webcal|\.ics\b/i.test(value)
  );
});
export const sourceSchema = z.object({
  id,
  title: text,
  url: url.optional(),
  evidence: text.optional(),
  graded: z.boolean().optional(),
});
const question = z.object({
  prompt: text,
  solution: text,
  topic: id,
  source: id,
  pointer: text,
  kind: z.enum(["Assigned", "Original practice", "Instructor sample"]),
});
const topic = z.object({
  id,
  title: text,
  intuition: text,
  definition: text,
  example: text,
  mistake: text,
  source: id,
  pointer: text,
  exercises: z.array(question).min(1),
});
export const lessonSchema = z.object({
  focus: z.object({ body: text, source: id, pointer: text }).optional(),
  topics: z.array(topic).min(1),
  quiz: z.array(question),
  sampleSource: id.optional(),
  sampleNote: text.optional(),
});
export const weekSchema = z.object({
  id,
  label: text,
  title: text,
  start: z.iso.date(),
  end: z.iso.date(),
  source: id,
  reading: text.optional(),
  part: text.optional(),
  sessions: z
    .array(
      z.object({
        dates: text,
        topic: text,
        reading: text.optional(),
        url: url.optional(),
      }),
    )
    .optional(),
  break: z.boolean().optional(),
  warning: text.optional(),
  lesson: lessonSchema.optional(),
});
export const assessmentSchema = z.object({
  id,
  title: text,
  weeks: z.array(id),
  due: date.optional(),
  weight: z.number().min(0).max(100).optional(),
  weightNote: text.optional(),
  scheduleLabel: text.optional(),
  note: text.optional(),
  timing: z
    .discriminatedUnion("kind", [
      z.object({ kind: z.literal("starts"), start: z.iso.date() }),
      z.object({
        kind: z.literal("quiz"),
        start: moment,
        minutes: z.number().int().positive(),
        tentative: z.boolean(),
      }),
      z.object({ kind: z.literal("test"), start: moment, end: moment, tentative: z.boolean() }),
      z.object({
        kind: z.literal("window"),
        start: z.iso.date(),
        end: z.iso.date(),
        minutes: z.number().int().positive(),
      }),
    ])
    .optional(),
  release: date.optional(),
  close: date.optional(),
  source: id,
  pointer: text,
  coverage: z
    .object({ confirmed: z.array(text), later: z.array(text), source: id, pointer: text })
    .optional(),
  conflict: z
    .object({
      message: text,
      source: id,
      pointer: text,
      proposed: date.optional(),
      field: z.enum(["due", "release", "close"]).optional(),
    })
    .optional(),
});
const note = z.object({ label: text, detail: text, email: z.email().optional() });
const outlineSchema = z.object({
  source: id,
  summary: text,
  instructor: z.object({ name: text, email: z.email(), office: text.optional(), hours: text }),
  quizNote: text.optional(),
  resources: z.array(id).min(1),
  assessmentNote: text,
  coursework: z.array(note),
  scheduleNote: text,
  textbook: text,
  policies: z.array(note),
  support: z.array(note),
  lectures: z
    .array(z.object({ section: text, room: text, time: text, name: text, email: z.email() }))
    .optional(),
});
export const courseSchema = z.object({
  id,
  code: text,
  name: text,
  institution: text,
  section: text.optional(),
  outline: outlineSchema.optional(),
  helpfulLinks: z.array(id).optional(),
  sources: z.array(sourceSchema),
  weeks: z.array(weekSchema),
  assessments: z.array(assessmentSchema),
});
export type Course = z.infer<typeof courseSchema>;
export type Outline = z.infer<typeof outlineSchema>;
export type Source = Course["sources"][number];
export type Week = Course["weeks"][number];
export type Lesson = NonNullable<Week["lesson"]>;
export type Question = Lesson["quiz"][number];
export type Assessment = Course["assessments"][number];
export const librarySchema = z.object({
  term: id,
  title: text,
  courses: z.array(courseSchema).min(1),
});
export type Library = z.infer<typeof librarySchema>;
export function currentWeek(c: Course, now: Date) {
  const today = day(now);
  return c.weeks.find((w) => w.start <= today && w.end >= today);
}
// The entire markup language is plain text, fenced code and two math delimiters.
export function fragments(body: string) {
  const parts = body.split(/(```[^]*?```|\$\$[^]*?\$\$|\$[^$\n]+?\$)/g);
  return parts.map((v, i) => {
    if (i % 2 === 0) {
      if (v.includes("$") || v.includes("```")) throw new Error("Unbalanced markup");
      return { plain: v };
    }
    if (v.startsWith("`")) return { code: v.slice(3, -3).replace(/^\n/, "") };
    const display = v.startsWith("$$");
    const n = display ? 2 : 1;
    const html = katex.renderToString(v.slice(n, -n), {
      displayMode: display,
      output: "htmlAndMathml",
      trust: false,
      maxExpand: 300,
      maxSize: 12,
      strict: "error",
      throwOnError: true,
    });
    if (html.includes("katex-error")) throw new Error("Invalid equation");
    return { html, display };
  });
}
function unique(records: { id: string }[]) {
  if (new Set(records.map((r) => r.id)).size !== records.length) throw new Error("Duplicate ID");
}
export function validate(value: unknown) {
  const lib = librarySchema.parse(value);
  unique(lib.courses);
  for (const c of lib.courses) {
    unique(c.weeks);
    unique(c.sources);
    unique(c.assessments);
    function ref(key: string, lesson = false) {
      const source = c.sources.find((s) => s.id === key);
      if (!source) throw new Error("Unknown evidence");
      if (source.graded && (lesson || source.evidence || !source.url))
        throw new Error("Graded work must stay link-only");
    }
    function week(key: string) {
      if (!c.weeks.some((w) => w.id === key)) throw new Error("Unknown week");
    }
    for (const key of c.helpfulLinks ?? []) ref(key);
    if (c.outline) {
      ref(c.outline.source, true);
      for (const key of c.outline.resources) ref(key);
      if (c.weeks.some((w) => w.id === "outline")) throw new Error("Reserved outline route");
    }
    for (const [i, w] of c.weeks.entries()) {
      if (w.start > w.end || (i && c.weeks[i - 1].end >= w.start))
        throw new Error("Overlapping week map");
      ref(w.source);
      const l = w.lesson;
      if (!l) continue;
      unique(l.topics);
      if (l.focus) {
        ref(l.focus.source, true);
        fragments(l.focus.body);
      }
      if (l.sampleSource) ref(l.sampleSource, true);
      for (const t of l.topics) {
        ref(t.source, true);
        for (const body of [t.intuition, t.definition, t.example, t.mistake]) fragments(body);
        if (t.exercises.some((q) => q.topic !== t.id)) throw new Error("Exercise mismatch");
      }
      for (const q of [...l.topics.flatMap((t) => t.exercises), ...l.quiz]) {
        ref(q.source, true);
        if (!l.topics.some((t) => t.id === q.topic)) throw new Error("Missing explanation");
        if (q.kind === "Instructor sample" && q.source !== l.sampleSource)
          throw new Error("Missing sample evidence");
        fragments(q.prompt);
        fragments(q.solution);
      }
    }
    for (const a of c.assessments) {
      if (a.timing && a.due) throw new Error("Ambiguous assessment date");
      if (a.timing && "end" in a.timing && Date.parse(a.timing.end) <= Date.parse(a.timing.start))
        throw new Error("Invalid assessment interval");
      ref(a.source);
      a.weeks.forEach((key) => week(key));
      if (a.coverage) ref(a.coverage.source);
      if (a.conflict) ref(a.conflict.source);
    }
  }
  return lib;
}
