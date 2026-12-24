// What Miscell's run_audit returns, and how to say it in plain words.
export type Finding = {
  sheet: string;
  address: string;
  score: number;
  evidence: string[];
  dependents: number;
  observed: string;
  neighbor_formula: string | null;
};

type Style = {
  fill?: string;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  large?: boolean;
  align?: "left" | "center" | "right";
};

export type SheetView = {
  name: string;
  widths: number[];
  /** Row number, then column, text, formula and style for each cell that isn't empty. */
  rows: [number, [number, string, string | null, number][]][];
};

export type Audit = {
  threshold: number;
  scored: number;
  unsupported: unknown[];
  findings: Finding[];
  view: { styles: Style[]; sheets: SheetView[] };
  /** The highlighted copy of the workbook, in base64. */
  review: string;
};

/** `id` is the check it answers, so a reply about an earlier file can be ignored. */
export type Update = { id: number } & (
  | { type: "checking" }
  | { type: "done"; audit: Audit; seconds: number }
  | { type: "failed"; message: string }
);

const signs: Record<string, [string, string]> = {
  "+": ["Adds", "add"],
  "-": ["Subtracts", "subtract"],
  "*": ["Multiplies", "multiply"],
  "/": ["Divides", "divide"],
};

export function explain({ evidence }: Finding) {
  const text = evidence.join("\n");
  const [, before, after] = /sign '(.)' became '(.)'/.exec(text) ?? [];
  if (signs[before] && signs[after])
    return `${signs[after][0]} where its neighbours ${signs[before][1]}`;
  if (/^number .* instead of formula/m.test(text))
    return "A typed number where a formula should be";
  const early = /stops before ([A-Z]+\d+), next to the total/.exec(text);
  if (early) return `The total stops before ${early[1]}`;
  const other = /\b([A-Z]+\d+) instead of ([A-Z]+\d+)/.exec(text);
  if (other) return `Uses ${other[1]} where the pattern says ${other[2]}`;
  if (/^expected /m.test(text)) return "Doesn’t match the formulas around it";
  if (/^fixed number/m.test(text))
    return "This number looks like it should be calculated";
  return "Something about this cell looks off";
}

/** The neighbours' formula, only when it's what gave the cell away. */
export const pattern = (finding: Finding) =>
  /^expected |^number .* instead of formula/m.test(finding.evidence.join("\n"))
    ? finding.neighbor_formula
    : null;

export const letters = (column: number): string =>
  (column > 26 ? letters(Math.floor((column - 1) / 26)) : "") +
  String.fromCharCode(65 + ((column - 1) % 26));
