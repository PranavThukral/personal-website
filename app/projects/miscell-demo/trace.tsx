"use client";

import { useState } from "react";
import { cases, model, names } from "./sample.json";
import { forward } from "./network";
import s from "./architecture.module.css";

// First and last input of each run, in model order.
const groups = [
  {
    name: "Neighbours",
    ask: "Do the cells beside it use the same pattern?",
    at: [[4, 16]],
  },
  {
    name: "Difference",
    ask: "If not, what changed? A sign, a function, a reference?",
    at: [[17, 28]],
  },
  {
    name: "Formula",
    ask: "What does it read, and what reads it?",
    at: [
      [0, 3],
      [29, 38],
      [45, 46],
    ],
  },
  {
    name: "Ranges",
    ask: "Does a total cover the whole block, or stop early?",
    at: [
      [39, 44],
      [61, 62],
      [89, 96],
    ],
  },
  {
    name: "Typed numbers",
    ask: "Is a number sitting where a formula should be?",
    at: [
      [47, 60],
      [99, 100],
    ],
  },
  {
    name: "Tables",
    ask: "Do other rows add up or multiply the same way?",
    at: [[63, 77]],
  },
  {
    name: "Layout",
    ask: "Do matching labels and sheets agree?",
    at: [
      [78, 88],
      [97, 98],
    ],
  },
].map((group) => ({
  ...group,
  index: group.at.flatMap(([a, b]) =>
    Array.from({ length: b - a + 1 }, (_, i) => a + i),
  ),
}));

const shade = (v: number) =>
  v === 0
    ? undefined
    : {
        background: v > 0 ? "#0b7a55" : "#d5342a",
        opacity: (0.25 + 0.75 * Math.min(1, Math.abs(v))).toFixed(3),
      };

export default function Trace() {
  const [index, setIndex] = useState(0);
  const [picked, pick] = useState("");
  const x = cases[index].vectors.H4;
  const { hidden, score } = forward(model, x);
  const show = (label: string, v: number) => () =>
    pick(`${label}: ${v.toFixed(3)}`);
  return (
    <figure className={s.trace}>
      <div className={s.cases} role="group" aria-label="Choose a version of H4">
        {["One wrong sign", "Whole column wrong", "Correct"].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i);
              pick("");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={s.layers}>
        <dl>
          {groups.map((group) => (
            <div key={group.name}>
              <dt>
                {group.name} <small>{group.index.length}</small>
              </dt>
              <dd>
                <p>{group.ask}</p>
                <span className={s.squares}>
                  {group.index.map((i) => (
                    <i
                      key={i}
                      style={shade(x[i])}
                      onPointerEnter={show(names[i].replaceAll("_", " "), x[i])}
                    />
                  ))}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <div className={s.hidden}>
          <strong>32 neurons</strong>
          <span>
            {hidden.map((v, i) => (
              <i
                key={i}
                style={shade(v)}
                onPointerEnter={show(`neuron ${i + 1}`, v)}
              />
            ))}
          </span>
        </div>
        <div className={s.score} aria-live="polite">
          <strong>Score</strong>
          <output data-flag={score >= model.threshold}>
            {score.toFixed(3)}
          </output>
          <code>{cases[index].formulas[2]}</code>
          <span>{score >= model.threshold ? "Flagged" : "Not flagged"}</span>
        </div>
      </div>
      <figcaption>
        {picked ||
          "Each square is one answer. Green is positive, red is negative and white is zero. Point at one to see what it is."}
      </figcaption>
    </figure>
  );
}
