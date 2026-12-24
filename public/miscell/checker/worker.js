// Runs Miscell's own Python on a workbook, in the browser. Nothing is uploaded.
// It lives here because Pyodide needs a module worker and Turbopack bundles classic ones.
// Messages to the page have the Update type in app/projects/miscell-demo/findings.ts.
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
// Pyodide has numpy and lxml. These are the rest of what Miscell needs.
const WHEELS = [
  "openpyxl-3.1.5-py2.py3-none-any.whl",
  "et_xmlfile-2.0.0-py3-none-any.whl",
  "defusedxml-0.7.1-py2.py3-none-any.whl",
];
const START = `
import json, sys
from pathlib import Path

sys.path.insert(0, "/checker")
from miscell.web import Refused, run_audit

def check(workbook):
    model = Path("/checker/checkpoints/clean-101/model.json")
    try:
        return json.dumps(run_audit(workbook.to_py().tobytes(), model))
    except Refused as refused:
        return json.dumps({"error": str(refused)})

check
`;

async function file(name) {
  const response = await fetch(new URL(name, import.meta.url));
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  return response.arrayBuffer();
}

async function start() {
  const [{ loadPyodide }, checker, ...wheels] = await Promise.all([
    import(`${PYODIDE}pyodide.mjs`),
    ...["checker.zip", ...WHEELS].map(file),
  ]);
  const python = await loadPyodide({ indexURL: PYODIDE });
  await python.loadPackage(["numpy", "lxml"], { messageCallback() {} });
  for (const wheel of wheels) python.unpackArchive(wheel, "wheel");
  python.unpackArchive(checker, "zip", { extractDir: "/checker" });
  return python.runPython(START);
}

const ready = start();
// Reported when a workbook arrives, so it isn't also an unhandled rejection.
ready.catch(() => {});

let newest = 0;
self.onmessage = async ({ data: { id, workbook } }) => {
  newest = id;
  const tell = (update) => self.postMessage({ id, ...update });
  const fail = (message, error) => {
    if (error) console.error(error);
    tell({ type: "failed", message });
  };
  let check;
  try {
    check = await ready;
  } catch (error) {
    fail("Python didn’t load. Check your connection and try again.", error);
    return;
  }
  // Another file was chosen while Python loaded, so only that one is wanted.
  if (id !== newest) return;
  tell({ type: "checking" });
  try {
    const began = performance.now();
    const audit = JSON.parse(check(new Uint8Array(workbook)));
    const seconds = (performance.now() - began) / 1000;
    if (audit.error) fail(`${audit.error}.`);
    else tell({ type: "done", audit, seconds });
  } catch (error) {
    fail("Miscell couldn’t check this workbook.", error);
  }
};
