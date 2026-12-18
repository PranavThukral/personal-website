import {
  mkdtempSync,
  rmSync,
  writeFileSync,
  readFileSync,
  readdirSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createServer } from "node:net";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";

const socket = createServer();
socket.listen(0, "127.0.0.1");
await once(socket, "listening");
const { port } = socket.address();
socket.close();
await once(socket, "close");
const origin = "http://127.0.0.1:" + port;
const key = randomBytes(32).toString("hex"),
  marker = "Synthetic-" + randomBytes(12).toString("hex");
const dir = mkdtempSync(join(tmpdir(), "subjects-access-"));
writeFileSync(join(dir, "reader.key"), key);
const data = {
  term: "test",
  title: marker,
  courses: [
    {
      id: "test",
      code: marker,
      name: "Example",
      institution: "Fictional",
      section: "0",
      sources: [
        { id: "outline", title: "Outline", evidence: marker },
      ],
      weeks: [
        {
          id: "week-1",
          label: "Week 1",
          source: "outline",
          title: marker,
          start: "2027-01-01",
          end: "2027-01-07",
        },
      ],
      assessments: [],
    },
  ],
};
writeFileSync(join(dir, "reviewed.json"), JSON.stringify(data));
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    String(port),
  ],
  {
    env: { ...process.env, SUBJECTS_READER_DIR: dir },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
let logs = "";
for (const pipe of [server.stdout, server.stderr])
  pipe.on("data", (buf) => {
    logs += buf;
  });
const post = (body, source = origin) =>
  fetch(origin + "/subjects/session", {
    method: "POST",
    redirect: "manual",
    headers: { origin: source },
    body: new URLSearchParams(body),
  });
try {
  for (let i = 0; i < 80; i++) {
    try {
      await fetch(origin);
      break;
    } catch {
      await wait(150);
    }
  }
  for (const route of [
    "",
    "/test/test",
    "/test/test/week-1",
    "/sources",
    "/files/reader.key",
    "/api/search?q=example",
    "/reviewed.json",
    "/test/test/week-1?_rsc=test",
  ]) {
    const response = await fetch(origin + "/subjects" + route, {
      headers: route.includes("_rsc")
        ? { RSC: "1" }
        : { cookie: "subjects-session=9999999999999.forged" },
    });
    const body = await response.text();
    assert.match(response.headers.get("cache-control"), /private.*no-store/);
    assert.ok(
      !body.includes(marker) && !body.includes(key) && body.includes("Sign in"),
    );
  }
  assert.equal((await post({ key }, "https://example.org")).status, 403);
  assert.equal((await post({ key }, "null")).status, 403);
  const invalid = await post({ key: "incorrect" });
  assert.equal(invalid.headers.get("set-cookie"), null);
  const login = await post({ key });
  const cookie = login.headers.get("set-cookie");
  assert.ok(
    cookie && cookie.includes("HttpOnly") && /samesite=strict/i.test(cookie),
  );
  const signed = await fetch(origin + "/subjects/test/test/week-1", {
    headers: { cookie: cookie.split(";")[0] },
  });
  assert.match(signed.headers.get("cache-control"), /private.*no-store/);
  const body = await signed.text();
  assert.ok(body.includes(marker) && !body.includes(key));
  assert.match(
    (await post({ logout: "1" })).headers.get("set-cookie"),
    /Max-Age=0/i,
  );
  const browser = await chromium.launch(
    process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {},
  );
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(4500);
    await page.goto(origin + "/subjects/test/test/week-1");
    await page.getByLabel("Reader key").fill(key);
    const submit = page.waitForResponse((response) =>
      response.url().endsWith("/subjects/session"),
    );
    await page.getByRole("button", { name: "Sign in" }).click();
    assert.equal((await submit).status(), 303);
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.getByLabel("Reader key").waitFor();
    await page.goto(origin + "/subjects/test/test/week-1");
    assert.equal(await page.locator(".sidebar").count(), 0);
    assert.ok(!(await page.content()).includes(marker));
  } finally {
    await browser.close();
  }
  for (const file of readdirSync(".next/static", { recursive: true }).filter(
    (f) => f.endsWith(".js"),
  )) {
    const client = readFileSync(join(".next/static", file), "utf8");
    assert.ok(
      !client.includes(marker) &&
        !client.includes("SUBJECTS_READER_DIR") &&
        !client.includes("reader.key"),
    );
  }
  assert.ok(!logs.includes(marker) && !logs.includes(key));
  console.log(
    "Production access, cache, cookie, bundle and log checks passed.",
  );
} finally {
  if (server.exitCode === null) {
    server.kill();
    await once(server, "exit");
  }
  if (dir.startsWith(join(tmpdir(), "subjects-access-")))
    rmSync(dir, { recursive: true });
}
