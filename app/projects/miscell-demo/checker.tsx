"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import {
  explain,
  letters,
  pattern,
  type Audit,
  type Finding,
  type Update,
} from "./findings";
import s from "./checker.module.css";

const LIMIT = 20 * 1024 * 1024;
// Findings listed before "Show all". On a phone the list sits above the sheet.
const first = () => (matchMedia("(max-width: 700px)").matches ? 3 : 40);
const samples = [
  { label: "Hackathon budget", href: "/miscell/checker/HackathonBudget.xlsx" },
  { label: "One wrong sign", href: "/miscell/OneError.xlsx" },
  { label: "Whole column wrong", href: "/miscell/RepeatedError.xlsx" },
];

type State =
  | { at: "idle" }
  | { at: "busy"; name: string; note: string }
  | { at: "failed"; message: string }
  | { at: "done"; id: number; name: string; audit: Audit; seconds: number };

const key = ({ sheet, address }: Finding) => `${sheet}!${address}`;
const plural = (n: number, one: string) =>
  `${n.toLocaleString("en-US")} ${one}${n === 1 ? "" : "s"}`;

const summary = (found: number) =>
  found ? `${plural(found, "cell")} to check` : "Nothing looks wrong";

const Grid = memo(function Grid({
  view,
  index,
  flags,
}: {
  view: Audit["view"];
  index: number;
  flags: Set<string>;
}) {
  const sheet = view.sheets[index];
  return (
    <table
      aria-label={sheet.name}
      // Freezing a very wide first column would leave no room for the rest.
      data-frozen={sheet.widths[0] <= 220 || undefined}
    >
      <colgroup>
        <col style={{ width: 40 }} />
        {sheet.widths.map((width, i) => (
          <col key={i} style={{ width }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th />
          {sheet.widths.map((_, i) => (
            <th key={i} scope="col">
              {letters(i + 1)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sheet.rows.map(([row, cells]) => {
          const filled = new Map(cells.map((cell) => [cell[0], cell]));
          return (
            <tr key={row}>
              <th scope="row">{row}</th>
              {sheet.widths.map((_, i) => {
                const [, text, formula, style] = filled.get(i + 1) ?? [];
                const look = style === undefined ? {} : view.styles[style];
                const address = letters(i + 1) + row;
                return (
                  <td
                    key={i}
                    data-cell={address}
                    data-flag={
                      flags.has(`${sheet.name}!${address}`) || undefined
                    }
                    data-clip={Boolean(filled.get(i + 2)?.[1]) || undefined}
                    title={formula ?? undefined}
                    style={{
                      background: look.fill,
                      color: look.color,
                      fontWeight: look.bold ? 700 : undefined,
                      fontStyle: look.italic ? "italic" : undefined,
                      fontSize: look.large ? 20 : undefined,
                      textAlign: look.align,
                    }}
                  >
                    {text}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
});

function Report({ name, audit, seconds }: State & { at: "done" }) {
  const { view, scored, threshold, unsupported } = audit;
  const findings = useMemo(
    () => audit.findings.toSorted((a, b) => b.score - a.score),
    [audit],
  );
  const flags = useMemo(() => new Set(findings.map(key)), [findings]);
  // A new object on every click, so choosing the same finding again scrolls back to it.
  const [picked, pick] = useState({ finding: findings.at(0) });
  const [sheet, setSheet] = useState(() =>
    Math.max(
      0,
      view.sheets.findIndex((s) => s.name === findings[0]?.sheet),
    ),
  );
  const [all, setAll] = useState(false);
  const [limit] = useState(first);
  const list = useRef<HTMLOListElement>(null);
  // Long and wide sheets are cut down for the preview.
  const shown = useMemo(() => {
    const { finding } = picked;
    if (!finding) return true;
    const found = view.sheets.find((s) => s.name === finding.sheet);
    const [, column, row] = /^([A-Z]+)(\d+)$/.exec(finding.address) ?? [];
    return Boolean(
      found?.rows.some(([at]) => at === Number(row)) &&
      found.widths.some((_, i) => letters(i + 1) === column),
    );
  }, [picked, view]);
  const scroll = useRef<HTMLDivElement>(null);
  const [copy, setCopy] = useState<string>();

  useEffect(() => {
    const bytes = Uint8Array.from(atob(audit.review), (c) => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes]));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL has to be revoked too
    setCopy(url);
    return () => URL.revokeObjectURL(url);
  }, [audit]);

  useEffect(() => {
    const box = scroll.current;
    const { finding } = picked;
    const cell =
      finding && view.sheets[sheet].name === finding.sheet
        ? box?.querySelector<HTMLElement>(`[data-cell="${finding.address}"]`)
        : undefined;
    if (!box || !cell) return;
    cell.dataset.picked = "";
    // Moves the sheet, never the page.
    box.scrollTo({
      left: cell.offsetLeft + cell.offsetWidth + 8 - box.clientWidth,
      top: cell.offsetTop - box.clientHeight / 2,
    });
    return () => {
      delete cell.dataset.picked;
    };
  }, [picked, sheet, view]);

  useEffect(() => {
    // "Show all" is gone once it's pressed, so the first new finding takes the focus.
    if (all) list.current?.children[limit]?.querySelector("button")?.focus();
  }, [all, limit]);

  const open = (finding: Finding) => {
    pick({ finding });
    setSheet(view.sheets.findIndex((s) => s.name === finding.sheet));
  };

  return (
    <>
      <div className={s.summary}>
        <p>
          <strong>{summary(findings.length)}</strong> {name}:{" "}
          {plural(scored, "cell")} scored in{" "}
          {seconds < 0.1 ? "under 0.1" : seconds.toFixed(1)} s.
          {unsupported.length
            ? ` ${plural(unsupported.length, "cell")} couldn’t be scored.`
            : ""}
        </p>
        <a href={copy} download={`${name.replace(/\.xlsx$/i, "")}.review.xlsx`}>
          Download the highlighted copy ↓
        </a>
      </div>
      <div className={s.report}>
        {findings.length ? (
          <ol className={s.findings} aria-label="Cells to check" ref={list}>
            {findings.slice(0, all ? undefined : limit).map((finding) => {
              const on = picked.finding === finding;
              const expected = pattern(finding);
              return (
                <li key={key(finding)}>
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => open(finding)}
                  >
                    <strong>{explain(finding)}</strong>
                    <span>
                      {view.sheets.length > 1 ? key(finding) : finding.address}
                    </span>
                    <output>{finding.score.toFixed(3)}</output>
                  </button>
                  {on ? (
                    <dl>
                      <dt>Now</dt>
                      <dd>{finding.observed}</dd>
                      {expected ? (
                        <>
                          <dt>Neighbours</dt>
                          <dd>{expected}</dd>
                        </>
                      ) : null}
                      {finding.dependents ? (
                        <>
                          <dt>Affects</dt>
                          <dd>{plural(finding.dependents, "other cell")}</dd>
                        </>
                      ) : null}
                    </dl>
                  ) : null}
                </li>
              );
            })}
            {!all && findings.length > limit ? (
              <li>
                <button type="button" onClick={() => setAll(true)}>
                  Show all {findings.length.toLocaleString("en-US")}
                </button>
              </li>
            ) : null}
          </ol>
        ) : null}
        <div className={s.book}>
          {shown ? null : (
            <p className={s.missing} role="status">
              {picked.finding?.address} is too far down or across for this
              preview. It’s marked in the highlighted copy.
            </p>
          )}
          <div
            className={s.scroll}
            ref={scroll}
            tabIndex={0}
            role="region"
            aria-label={`${name}, ${view.sheets[sheet].name}`}
          >
            <Grid view={view} index={sheet} flags={flags} />
          </div>
          {view.sheets.length > 1 ? (
            <div className={s.tabs} role="group" aria-label="Sheets">
              {view.sheets.map((tab, i) => (
                <button
                  key={tab.name}
                  type="button"
                  aria-pressed={i === sheet}
                  onClick={() => setSheet(i)}
                >
                  {tab.name}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <p className={s.note}>
        Anything scoring over {threshold.toFixed(3)} gets flagged. That’s a
        reason to look, not proof, and a mistake copied down a whole column can
        still slip through.
      </p>
    </>
  );
}

export default function Checker() {
  const worker = useRef<Worker>(undefined);
  const input = useRef<HTMLInputElement>(null);
  const chooser = useRef<HTMLButtonElement>(null);
  const latest = useRef(0);
  const python = useRef<"loading" | "ready" | "checking">("loading");
  const [state, setState] = useState<State>({ at: "idle" });
  const [over, setOver] = useState(false);

  useEffect(() => () => worker.current?.terminate(), []);

  const stop = () => {
    latest.current++;
    worker.current?.terminate();
    worker.current = undefined;
    python.current = "loading";
  };

  const check = async (name: string, read: () => Promise<ArrayBuffer>) => {
    // Python can't be interrupted, so a check that's still running is thrown away.
    if (python.current === "checking") stop();
    const id = ++latest.current;
    setState({
      at: "busy",
      name,
      note:
        python.current === "loading"
          ? "Getting Python ready. This takes a few seconds the first time…"
          : `Checking ${name}…`,
    });
    try {
      worker.current ??= new Worker("/miscell/checker/worker.js", {
        type: "module",
      });
      const running = worker.current;
      const fail = (message: string) => {
        stop();
        setState({ at: "failed", message });
      };
      running.onerror = () => fail("Miscell couldn’t start in this browser.");
      running.onmessage = ({ data }: MessageEvent<Update>) => {
        python.current = data.type === "checking" ? "checking" : "ready";
        if (data.id !== latest.current) return;
        if (data.type === "checking")
          setState({ at: "busy", name, note: `Checking ${name}…` });
        else if (data.type === "failed") fail(data.message);
        else
          setState({
            at: "done",
            id,
            name,
            audit: data.audit,
            seconds: data.seconds,
          });
      };
      const workbook = await read();
      if (id === latest.current)
        running.postMessage({ id, workbook }, [workbook]);
    } catch {
      if (id !== latest.current) return;
      stop();
      setState({ at: "failed", message: "That file couldn’t be read." });
    }
  };

  const choose = (file?: File) => {
    if (!file) return;
    let message = "";
    if (!/\.xlsx$/i.test(file.name))
      message = "That isn’t an .xlsx file. Save it as .xlsx and try again.";
    else if (file.size > LIMIT) message = "That file is over 20 MB.";
    if (!message) return void check(file.name, () => file.arrayBuffer());
    if (state.at === "busy") stop();
    setState({ at: "failed", message });
  };

  return (
    <div
      className={s.checker}
      data-over={over || undefined}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        choose(event.dataTransfer.files[0]);
      }}
    >
      <div className={s.controls}>
        <button
          ref={chooser}
          type="button"
          className={s.primary}
          onClick={() => input.current?.click()}
        >
          Choose an .xlsx file
        </button>
        <input
          ref={input}
          type="file"
          accept=".xlsx"
          hidden
          onChange={(event) => {
            choose(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <span>or try</span>
        {samples.map(({ label, href }) => (
          <button
            key={href}
            type="button"
            onClick={() =>
              check(`${label}.xlsx`, async () => {
                const response = await fetch(href);
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.arrayBuffer();
              })
            }
          >
            {label}
          </button>
        ))}
      </div>
      <div
        // Once it's done, the heading below says it to everyone else.
        className={state.at === "done" ? "sr-only" : s.status}
        role="status"
        data-failed={state.at === "failed"}
      >
        {state.at === "busy" ? (
          <>
            {state.note}{" "}
            <button
              type="button"
              onClick={() => {
                stop();
                setState({ at: "idle" });
                chooser.current?.focus();
              }}
            >
              Cancel
            </button>
          </>
        ) : state.at === "failed" ? (
          state.message
        ) : state.at === "idle" ? (
          "You can also drop a file here. It’s checked in this tab and never uploaded. The first check downloads about 12 MB, which is mostly Python."
        ) : (
          `${summary(state.audit.findings.length)} in ${state.name}.`
        )}
      </div>
      {state.at === "done" ? <Report key={state.id} {...state} /> : null}
    </div>
  );
}
