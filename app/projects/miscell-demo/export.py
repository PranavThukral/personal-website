"""Run python -B app/projects/miscell-demo/export.py PATH_TO_MISCELL with Miscell dependencies installed."""
import json
import sys
from pathlib import Path

root = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(root))
from miscell.pipeline import extract, load_auditor, predict, read_book

path = root / "checkpoints/clean-101/model.json"
net, cutoff, mode = load_auditor(path)
model = json.loads(path.read_text())
names = model.pop("features")
one, repeated = [read_book(root / f"examples/{name}Error.xlsx") for name in ("One", "Repeated")]
sheet = "Channel sales"
correct = dict(one)
correct[sheet, "H4"] = "=F4-G4"
rows = []
for i in range(2, 9):
    current = sum(one[sheet, f"{col}{i}"] for col in "BCDE") if i < 8 else sum(r["current"] for r in rows)
    rows.append(dict(channel=one[sheet, f"A{i}"], current=current, previous=one[sheet, f"G{i}"]))
cases = []
for book in (one, repeated, correct):
    inputs = extract(book, extended=mode)
    scores = predict(inputs, net)
    print(scores[sheet, "H4"], {a:s for (_,a),s in scores.items() if s is not None and s >= cutoff})
    cases.append(dict(formulas=[book[sheet, f"H{i}"] for i in range(2,9)],
                      vectors={k[1]: inputs[k].values for k, s in scores.items() if s is not None}))
data = dict(names=names, model=model, rows=rows, cases=cases)
target = Path(__file__).with_name("sample.json")
target.write_text(json.dumps(data, separators=(",", ":"))+"\n", encoding="utf8")
