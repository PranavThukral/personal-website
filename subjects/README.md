# Subjects

Subjects displays prepared course weeks, practice problems and deadlines. The calendar uses the dates in the lesson library. There are no background jobs or school account connections.

## Open Subjects

Run `npm ci` and `npm run dev`, then open [Subjects](http://localhost:3000/subjects). For a production build, run `npm run build` and `npm run subjects -- preview` and open [Subjects on port 3110](http://127.0.0.1:3110/subjects).

Anyone can open the [EC140 overview](https://www.pranavthukral.com/subjects/winter-2027/ec-140) and [outline](https://www.pranavthukral.com/subjects/winter-2027/ec-140/outline) directly. The [Winter 2027 library](winter-2027.json) is public. Use original summaries, public references and links to course platforms. Keep restricted files, credentials, student information and personal notes out of the library.

## Set up a course

Each course shows **Helpful links** above **Upcoming dates**. Add the textbook, course portal and other resources to `sources`, then list their IDs in display order in `helpfulLinks`. A course with an `outline` automatically gets a **Course outline** link first. Use `outline.resources` for the full reading list. Scheduled weeks can stay in the outline until lessons are ready.

## Prepare a week

Share the permitted slides, readings, assignments and notices for one course together. Include any stopping point the instructor gave in class. You can ask an AI assistant to turn these into a concise lesson, link exercises to the relevant explanations and check the worked answers. A later announcement needs a separate update.

Use [the library schema](model.ts) and [fictional lessons](sample.ts) as references. Use plain text with `$...$` for inline LaTeX, `$$...$$` for display equations and triple backticks for code. Check the dates, source references and solutions. Keep live graded work to metadata, coverage and the official link.

## Study with the sample

After building, run `npm run subjects -- sample` for five fictional courses on port 3107. The dates move with the Toronto week so that Week 3 stays current.

Open [MATH 135](http://127.0.0.1:3107/subjects/winter-2027/math-135) or [Week 3](http://127.0.0.1:3107/subjects/winter-2027/math-135/week-3). **Questions only** hides explanations. **Sample quiz** and **Quizzes** link to practice and assessment information. A citation opens the original URL when supplied and otherwise shows the course source note.
