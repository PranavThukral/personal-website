import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const origin = process.env.SUBJECTS_TEST_ORIGIN ?? "http://127.0.0.1:3107";
const dir = "deliverables/subjects";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch(
  process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {},
);
try {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    permissions: ["clipboard-read", "clipboard-write"],
  });
  page.setDefaultTimeout(6000);
  const root = "/subjects",
    course = root + "/winter-2027/math-135",
    week = course + "/week-3";
  async function load(route) {
    const response = await page.goto(origin + route);
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    if (route.startsWith(root)) {
      assert.match(response.headers()["cache-control"], /no-store/);
      assert.equal(await page.locator(".goose,.sidebar").count(), 0);
      assert.equal(await page.locator('a[href*="/subjects/sync"]').count(), 0);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
    }
  }
  const shot = async (name) =>
    page.screenshot({
      path: path.join(dir, name + ".png"),
      animations: "disabled",
      style: "nextjs-portal{display:none}",
    });
  const link = (name) => page.getByRole("link", { name, exact: true }).first();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const [name, url] of Object.entries({
      article: "/projects/bankingbench",
      subjects: root,
      course,
      week,
      conflict: week + "?assessment=quiz-3&case=conflict",
    })) {
      await load(url);
      await shot(name + "-" + width);
    }
    await load(root);
    const heading = page.locator("#month-name");
    const initial = await heading.innerText();
    assert.equal(
      initial,
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Toronto",
        month: "long",
        year: "numeric",
      }).format(new Date()),
    );
    assert.equal(await page.locator(".course-list a").count(), 5);
    assert.equal(await page.locator("td[aria-current=date]").count(), 1);
    const palette = await page
      .locator(".course-list .course-dot")
      .evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor));
    assert.equal(new Set(palette).size, 5);
    await page.getByRole("button", { name: "Next month" }).click();
    assert.notEqual(await heading.innerText(), initial);
    await page.getByRole("button", { name: "Previous month" }).click();
    assert.equal(await heading.innerText(), initial);
    await page.getByRole("button", { name: "Previous month" }).click();
    await page.getByRole("button", { name: "Today" }).click();
    assert.equal(await heading.innerText(), initial);
    const quiz = page
      .locator("td .event")
      .filter({ hasText: /^Quiz 3$/ })
      .and(page.locator('[data-color="0"]'))
      .first();
    if (width === 390) {
      const cell = page
        .locator("td")
        .filter({ has: page.locator('.event[data-color="0"]').filter({ hasText: /^Quiz 3$/ }) })
        .first();
      await cell.getByRole("button").click();
      await page.locator(".day-agenda a").filter({ hasText: "MATH 135" }).click();
    } else await quiz.click();
    assert.match(await page.locator(".scope-lines").first().innerText(), /Confirmed · Congruences/);
    await load(root);
    const courses = await page
      .locator(".course-list a")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")));
    const topics = new Set();
    for (const url of courses) {
      await load(url);
      const code = await page.locator("h1").innerText();
      assert.equal(code.toLowerCase().replace(" ", "-"), url.split("/").at(-1));
      const open = page.locator(".open-week");
      assert.equal(await page.locator(".course-main h2").first().innerText(), "Weekly lessons");
      assert.equal(await open.locator("strong").innerText(), "Week 3");
      assert.equal(await open.getAttribute("href"), url + "/week-3");
      assert.deepEqual(
        await page
          .locator(".week-links a")
          .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href"))),
        ["questions", "sample", "quizzes"].map((id) => url + "/week-3#" + id),
      );
      assert.equal(await page.locator("#past > a").count(), 2);
      assert.ok(await page.locator("#deadlines .deadline").count());
      assert.ok(await page.locator(".helpful-links a").count());
      assert.equal(
        await page.locator(".helpful-links + #deadlines h2").innerText(),
        "Upcoming dates",
      );
      const linksBox = await page.locator(".helpful-links").boundingBox();
      const datesBox = await page.locator("#deadlines").boundingBox();
      assert.ok(linksBox.y + linksBox.height <= datesBox.y);
      if (width === 1440) {
        const weekBox = await page.locator(".current-week").boundingBox();
        assert.ok(weekBox.x + weekBox.width <= linksBox.x);
      }
      assert.equal(
        await page.locator(".article-body,.problem,.answer,.katex,.week-reading").count(),
        0,
      );
      assert.doesNotMatch(
        await page.content(),
        /Think of a clock|Justify your answer using divisibility|Worked solution/,
      );
      assert.doesNotMatch(
        await page.locator("main").innerText(),
        /Try it here|Needs review|Review congruences/,
      );
      await open.press("Enter");
      await page.waitForURL(origin + url + "/week-3");
      assert.equal(await page.locator("h1").innerText(), "Week 3");
      assert.equal(await page.locator("#past,#deadlines").count(), 0);
      topics.add(await page.locator(".article-body h2").first().innerText());
      await link(code).click();
      await page.waitForURL(origin + url);
    }
    assert.equal(topics.size, 5);
    await load(course);
    await link("Questions only").click();
    await page.waitForURL(origin + week + "#questions");
    assert.equal(await page.locator(".explanation:visible").count(), 0);
    assert.equal(await page.locator(".problem:visible").count(), 3);
    await load(course);
    await page.locator("#past > a").first().click();
    assert.equal(await page.locator("h1").innerText(), "Week 2");
    await link("All weeks").click();
    await page.waitForURL(origin + course);
    if (width === 390) await link("Links & dates ↓").click();
    await page.locator("#deadlines a").filter({ hasText: "Problem set 2" }).click();
    await page.locator(".scope").getByText("Coverage unknown").waitFor();
    await page.locator(".scope").getByText("Week 2").click();
    await page.waitForURL(origin + course + "/week-2?assessment=set-2");
    await load(week);
    assert.ok(await page.locator(".katex-mathml math").count());
    assert.equal(await page.locator("details[open]").count(), 0);
    if (width === 390) {
      await page.locator(".week-contents summary").press("Enter");
      await page.locator(".week-contents").getByText("Congruences questions").click();
      await page.waitForURL("**#practice");
      await load(week);
    }
    await link("Questions only").press("Enter");
    await page.waitForURL("**#questions");
    assert.equal(
      await page.locator(".explanation:visible,#sample:visible,#quizzes:visible").count(),
      0,
    );
    assert.equal(await page.locator(".problem:visible").count(), 3);
    await page.locator("#questions").evaluate((node) => node.blur());
    await shot("questions-" + width);
    const q = page.locator(".problem").first();
    await q.getByRole("button").press("Enter");
    await page.getByRole("button", { name: "Copied" }).waitFor();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    for (const part of ["MATH 135", "a-b", "73", "ex. 6"]) assert.ok(copied.includes(part));
    assert.doesNotMatch(copied, /84|http|solution/i);
    await q.locator(".answer summary").press("Enter");
    await q.locator(".answer p").waitFor();
    await shot("practice-" + width);
    await q.locator(".answer summary").press("Space");
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator(".answer:visible,.attempt:visible").count(), 0);
    if (width === 1440) {
      const pdf = await page.pdf({
        format: "Letter",
        path: path.join(dir, "print.pdf"),
        margin: { top: "14mm", bottom: "14mm", left: "16mm", right: "16mm" },
      });
      const task = getDocument({ data: new Uint8Array(pdf), verbosity: 0 });
      const doc = await task.promise;
      let printed = "";
      for (let i = 1; i <= doc.numPages; i++) {
        const text = await (await doc.getPage(i)).getTextContent();
        printed += text.items.map((item) => item.str).join(" ");
      }
      assert.match(printed, /divisibility/);
      assert.doesNotMatch(printed, /84|Worked solution|Try it here|Copy question/);
      await task.destroy();
    }
    await page.emulateMedia({ media: "screen" });
    await q.getByRole("link", { name: "Back to congruences" }).click();
    await page.waitForURL("**#topic-congruences");
    await page.locator(".explanation").first().waitFor();
    await link("Questions only").click();
    await page.locator('.week-links a[href="#sample"]').click();
    await page.locator("#sample").waitFor();
    assert.ok(
      await page.locator("#sample").evaluate((el) => el.getBoundingClientRect().top < innerHeight),
    );
    await page.locator('.week-links a[href="#quizzes"]').click();
    await page.waitForURL("**#quizzes");
    await page.locator("#quizzes").getByText("Quiz 3 notice").click();
    await page
      .locator("#math-135-notice")
      .getByText(/Stop before/)
      .waitFor();
    await page.waitForURL(origin + root + "/sources#math-135-notice");
    assert.equal(await page.locator("h1").innerText(), "Course sources");
    await load(course + "/week-2");
    await link("Week 3 →").click();
    await page.locator('.week-links a[href="#sample"]').click();
    await page.waitForURL("**#sample");
    await page.locator("#sample .quiz-answers summary").press("Enter");
    assert.equal(await page.locator(".quiz-answers p:visible").count(), 2);
  }
  for (const [change, phrase] of [
    ["moved", "Monday,"],
    ["conflict", "Question 2 includes inverses"],
  ]) {
    await load(week + "?assessment=quiz-3&case=" + change);
    const scope = await page.locator(".week-reading").innerText();
    assert.ok(scope.includes(phrase) && scope.includes("Confirmed · Congruences"));
    assert.equal(await page.locator(".problem").count(), 5);
  }
  assert.equal((await page.request.get(origin + root + "/sync")).status(), 404);
  console.log("Reader checks passed");
} finally {
  await browser.close();
}
