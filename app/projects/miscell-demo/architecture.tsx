import type { CSSProperties } from "react";
import s from "./architecture.module.css";
import { Tex } from "./tex";

const steps = [
  { name: "Read the cell", value: "=F4+G4", note: "the formula in H4" },
  {
    name: "Find its pattern",
    value: "R[0]C[-2] + R[0]C[-1]",
    note: "“add the two cells to my left”",
  },
  {
    name: "Describe it",
    value: "101 numbers",
    note: "including whether its neighbours share that pattern",
  },
  {
    name: "Run the network",
    value: "32 neurons",
    note: "each one weighs up all 101 numbers",
  },
  { name: "Score it", value: "0.998", note: "over 0.483, so it’s flagged" },
];

export function Pipeline() {
  return (
    <figure className={s.figure}>
      <ol className={s.steps}>
        {steps.map((step) => (
          <li key={step.name}>
            <strong>{step.name}</strong>
            <code>{step.value}</code>
            <span>{step.note}</span>
          </li>
        ))}
      </ol>
      <div className={s.math}>
        <Tex
          block
        >{String.raw`h = \tanh(Wx + b) \qquad W \in \mathbb{R}^{32 \times 101}`}</Tex>
        <Tex
          block
        >{String.raw`p = \sigma(v^{\top} h + c) \qquad v \in \mathbb{R}^{32}`}</Tex>
        <Tex
          block
        >{String.raw`\underbrace{32 \cdot 101 + 32}_{\text{hidden}} + \underbrace{32 + 1}_{\text{output}} = 3{,}297`}</Tex>
      </div>
    </figure>
  );
}

const sheets = [
  {
    name: "Batch",
    color: "#714164",
    formulas: [],
    math: String.raw`x, \; y`,
    note: "32 example cells and the right answer for each: 1 if it’s a mistake, 0 if it isn’t.",
  },
  {
    name: "Weights",
    color: "#215799",
    formulas: [],
    math: String.raw`W, \; b, \; v, \; c`,
    note: "The network itself, stored as 3,297 numbers.",
  },
  {
    name: "Forward",
    color: "#00685f",
    formulas: ["=TANH(SUMPRODUCT(Batch!C5:CZ5,Weights!B5:CY5))"],
    math: String.raw`h = \tanh(Wx + b)`,
    note: "Runs the neurons. Each one multiplies the inputs by its weights, adds them up and squashes the total to between −1 and 1.",
  },
  {
    name: "Gradients",
    color: "#a24225",
    formulas: ["=C5-Batch!B5", "=D5*Weights!C40*(1-Forward!C5^2)"],
    math: String.raw`\delta = (p - y)\, v \odot (1 - h^2)`,
    note: "Compares each score with the right answer, then works out how much each neuron was to blame.",
  },
  {
    name: "Next",
    color: "#2c6c39",
    formulas: [
      "=Weights!B5-Training!$D$6/Training!$F$6*SUMPRODUCT(Gradients!F5:F36,Batch!C5:C36)",
    ],
    math: String.raw`W \leftarrow W - \tfrac{\eta}{32} \textstyle\sum \delta x^{\top}`,
    note: "Nudges every weight in the direction that makes the error smaller.",
  },
];

export function Worksheets() {
  return (
    <figure className={s.figure}>
      <ol className={s.sheets}>
        {sheets.map((sheet) => (
          <li
            key={sheet.name}
            style={{ "--tab": sheet.color } as CSSProperties}
          >
            <strong>{sheet.name}</strong>
            <div>
              <Tex>{sheet.math}</Tex>
              {sheet.formulas.map((formula) => (
                <code key={formula}>{formula}</code>
              ))}
              <p>{sheet.note}</p>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}

const networks = [
  {
    name: "Connected cells",
    size: "3,361",
    math: String.raw`\begin{aligned} u, n, r &= h(\text{cell}),\; h(\text{neighbours}),\; h(\text{links}) \\ p &= \sigma\big(c + a^{\top} u + d^{\top} (u-n)^2 + e^{\top} (u-r)^2\big) \end{aligned}`,
    note: "This one looks at the cell, the average of its neighbours and the average of the cells it’s linked to by formulas, then asks how different they are. All three go through the same 32 neurons, so it’s only 64 parameters bigger.",
    result:
      "It raised fewer false alarms than the first network, but found fewer mistakes too.",
  },
  {
    name: "Signs",
    size: "4,260",
    math: String.raw`P(+, -, \times, \div) = \operatorname{softmax}(V h(x))`,
    note: "This one covers up the sign in a copied formula and guesses what it should be from the headings, units and layout. If it’s confident the sign should be different, it flags every copy.",
    result:
      "It caught 75 of the 92 copied mistakes I made to test it, but didn’t find any in the real spreadsheets.",
  },
];

export function Networks() {
  return (
    <ul className={s.networks}>
      {networks.map((net) => (
        <li key={net.name}>
          <h3>{net.name}</h3>
          <span>{net.size} parameters</span>
          <div className={s.scroll}>
            <Tex block>{net.math}</Tex>
          </div>
          <p>{net.note}</p>
          <p>{net.result}</p>
        </li>
      ))}
    </ul>
  );
}

const results = [
  {
    name: "Checked by researchers",
    books: "14",
    found: "842 of 1,028",
    share: 82,
    flagged: "1,183",
    note: "The first set is 14 spreadsheets that researchers checked by hand. Most of the mistakes were numbers typed where a formula should be, and Miscell is quite effective at catching those. One spreadsheet had a lot of them, though, and supplied 537 of the 842. Without it, Miscell found 63% of the mistakes, and a little under half of the cells it flagged were real ones.",
  },
  {
    name: "Enron",
    books: "29",
    found: "29 of 724",
    share: 4,
    flagged: "839",
    note: "The second set is 29 spreadsheets from Enron, but there, most of the wrong formulas had been copied across whole blocks of cells. That’s a weak point for this model, and the results reflect it.",
  },
];

export function Results() {
  return (
    <>
      <div className={s.scroll}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Test set</th>
              <th>Spreadsheets</th>
              <th>Mistakes found</th>
              <th>Cells it flagged</th>
            </tr>
          </thead>
          <tbody>
            {results.map((row) => (
              <tr key={row.name}>
                <th scope="row">{row.name}</th>
                <td>{row.books}</td>
                <td>
                  {row.found} <b>{row.share}%</b>
                  <i
                    className={s.bar}
                    style={{ "--share": `${row.share}%` } as CSSProperties}
                  />
                </td>
                <td>{row.flagged}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={s.notes}>
        {results.map((row) => (
          <p key={row.name}>{row.note}</p>
        ))}
      </div>
    </>
  );
}
