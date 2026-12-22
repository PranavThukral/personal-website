"use client";

import { useState } from "react";
import { cases, model, rows } from "./sample.json";
import { score } from "./score";
import styles from "./study.module.css";

const format = new Intl.NumberFormat("en-US");
const versions = [
  {
    label: "One wrong sign",
    result: "1 mistake, 1 caught",
    note: "H4 adds while the other six rows subtract. It stands out, so its score is high.",
  },
  {
    label: "Whole column wrong",
    result: "7 mistakes, 0 caught",
    note: "Every row adds, so they all look normal. H4 is just as wrong as before, but its score drops to almost nothing.",
  },
  {
    label: "Correct",
    result: "No mistakes",
    note: "Every row subtracts. H4 gets exactly the same score as it did in the wrong column, because Miscell can’t tell the two apart.",
  },
];

export default function Sheet() {
  const [index, setIndex] = useState(0);
  const sample = cases[index];
  const vectors: Record<string, number[]> = sample.vectors;
  return (
    <div className={styles.demo}>
      <div
        className={styles.controls}
        role="group"
        aria-label="Change formulas"
      >
        {versions.map(({ label }, i) => (
          <button
            key={label}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={styles.sheet}>
        <table aria-label="Channel sales, selected columns">
          <thead>
            <tr>
              {["", "A", "F", "G", "H"].map((c) => (
                <th key={c}>{c}</th>
              ))}
              <th />
            </tr>
            <tr>
              <th>1</th>
              <th>Channel</th>
              <th>This year</th>
              <th>Last year</th>
              <th>Change</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ channel, current, previous }, i) => {
              const [left, sign, right] = sample.formulas[i].split(/([+-])/);
              const change =
                sign === "+" ? current + previous : current - previous;
              const value = score(vectors[`H${i + 2}`]);
              return (
                <tr key={channel}>
                  <th scope="row">{i + 2}</th>
                  <td>{channel}</td>
                  <td>{format.format(current)}</td>
                  <td>{format.format(previous)}</td>
                  <td>
                    <code>
                      {left}
                      <b className={sign === "+" ? styles.plus : undefined}>
                        {sign}
                      </b>
                      {right}
                    </code>
                    {format.format(change)}
                  </td>
                  <td data-flag={value >= model.threshold}>
                    {value.toFixed(3)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className={styles.result} aria-live="polite">
        <strong>{versions[index].result}</strong>
        <p>{versions[index].note}</p>
      </div>
    </div>
  );
}
