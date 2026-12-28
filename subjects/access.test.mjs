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
const math = root + "/winter-2027/math-138";
const mathOutline = math + "/outline";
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
    [math, "Calculus 2 for Honours Mathematics"],
    [mathOutline, "Best 8 of 9"],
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
      async function checkCourseLayout() {
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await page.locator(".course-main h2").first().innerText(), "Weekly lessons");
        assert.equal(
          await page.locator(".course-main .week-plan a").getAttribute("href"),
          new URL(page.url()).pathname + "/outline#week-1",
        );
        const lessons = await page.locator(".current-week h2").boundingBox();
        const helpful = await page.locator("#helpful").boundingBox();
        const grading = await page.locator("#grading h2").boundingBox();
        const dates = await page.locator("#deadlines h2").boundingBox();
        assert.ok(lessons.y < grading.y);
        if (width === 1440) {
          assert.ok(lessons.x + lessons.width <= helpful.x);
          assert.ok(Math.abs(lessons.y - helpful.y) < 1);
          assert.ok(Math.abs(grading.y - dates.y) < 1);
        } else assert.ok(lessons.y < helpful.y);
        assert.equal(await page.locator("#grading thead th").count(), 3);
      }
      await page.goto(outline + "#schedule");
      await page.locator("#schedule").waitFor();
      assert.match(await page.locator("#schedule").innerText(), /Reading [Ww]eek/);
      await page.locator(".article-nav a").first().click();
      await page.waitForURL(course);
      await checkCourseLayout();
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
      await page.goto(root);
      await page.locator(".course-list a").filter({ hasText: "MATH 138" }).click();
      await page.waitForURL(math);
      await checkCourseLayout();
      assert.equal(await page.locator(".sidebar,.goose,.open-week").count(), 0);
      assert.equal(await links.first().getAttribute("href"), new URL(mathOutline).pathname);
      assert.equal(await page.locator(".helpful-links a[href*='odyssey.uwaterloo.ca']").count(), 1);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      await links.first().click();
      await page.waitForURL(mathOutline);
      assert.deepEqual(await page.locator("#grading .weight").allTextContents(), [
        "20%",
        "30%",
        "50%",
      ]);
      assert.match(
        await page.locator("#assessment-midterm").innerText(),
        /Wednesday, Mar 3.*7:00.*8:50/,
      );
      assert.match(await page.locator("#assessment-final").innerText(), /Registrar/);
      assert.equal(await page.locator("#contacts a[href^='mailto:']").count(), 10);
      assert.equal(await page.locator(".outline-week").count(), 13);
      assert.equal(await page.locator("#quizzes .outline-assessment").count(), 9);
      const dates = [
        "Jan 20",
        "Jan 27",
        "Feb 3",
        "Feb 10",
        "Feb 24",
        "Mar 10",
        "Mar 17",
        "Mar 24",
        "Mar 31",
      ];
      for (const [i, date] of dates.entries()) {
        const quiz = page.locator("#assessment-quiz-" + (i + 1));
        const text = await quiz.innerText();
        assert.ok(text.includes("Wednesday, " + date));
        assert.match(text, /4:00.*50 min.*Tentative/);
        assert.equal(await quiz.locator("th,td").count(), 3);
        assert.equal(await quiz.locator("a").getAttribute("href"), "#week-" + (i + 1));
      }
      await page.locator("#assessment-quiz-5 a").click();
      await page.waitForURL(mathOutline + "#week-5");
      assert.match(await page.locator("#week-5").innerText(), /Differential equations/);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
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
