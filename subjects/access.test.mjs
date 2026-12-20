import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { setTimeout as wait } from "node:timers/promises";
import { chromium } from "playwright";

const socket = createServer();
socket.listen(0, "127.0.0.1");
await once(socket, "listening");
const { port } = socket.address();
socket.close();
await once(socket, "close");
const origin = "http://127.0.0.1:" + port;
const root = origin + "/subjects";
const course = root + "/winter-2027/ec-140";
const outline = course + "/outline";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
  { env: { ...process.env, SUBJECTS_SAMPLE: "0" }, stdio: "inherit" },
);
try {
  for (let i = 0; i < 80; i++) {
    try {
      await fetch(origin);
      break;
    } catch {
      await wait(150);
    }
  }
  // Each request is independent, including deep links opened by a new student.
  for (const [url, content] of [
    [root, "EC140"],
    [course, "Helpful links"],
    [outline, "Grading"],
    [root + "/sources", "Course sources"],
  ]) {
    const response = await fetch(url, { redirect: "error" });
    assert.equal(response.status, 200, url);
    assert.equal(response.headers.get("set-cookie"), null);
    const html = await response.text();
    assert.ok(html.includes(content), url);
    assert.doesNotMatch(html, /type="password"|Reader key|Sign in|Sign out|Fictional sample/i);
  }
  const oldSession = await fetch(root + "/session", { method: "POST" });
  assert.ok([404, 405].includes(oldSession.status));
  const browser = await chromium.launch(
    process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {},
  );
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(5000);
      await page.goto(outline + "#schedule");
      await page.locator("#schedule").waitFor();
      assert.match(await page.locator("#schedule").innerText(), /Reading [Ww]eek/);
      await page.locator(".article-nav a").first().click();
      await page.waitForURL(course);
      const links = page.locator(".helpful-links a");
      assert.equal(await links.first().innerText(), "Course outline");
      assert.ok(await page.locator('.helpful-links a[href^="https:"]').count());
      assert.equal(
        await page.locator(".helpful-links + #deadlines h2").innerText(),
        "Upcoming dates",
      );
      await links.first().click();
      await page.waitForURL(outline);
      assert.equal(await page.locator("#grading .outline-assessment").count(), 5);
      assert.equal(await page.locator(".outline-week").count(), 13);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.equal((await page.context().cookies()).length, 0);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log("Public Subjects, course, outline and source links passed without a session.");
} finally {
  if (server.exitCode === null) {
    server.kill();
    await once(server, "exit");
  }
}
