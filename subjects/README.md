# Subjects

Subjects displays prepared course weeks, practice problems and deadlines. The calendar uses the dates in the lesson library. There are no background jobs or school account connections.

## Study with the sample

Run `npm ci` and `npm run dev`, then open [Subjects](http://localhost:3000/subjects). The public example contains five fictional courses. The demo dates move with the current Toronto week so that Week 3 stays current.

Open [MATH 135](http://localhost:3000/subjects/winter-2027/math-135) for the course overview, or [Week 3](http://localhost:3000/subjects/winter-2027/math-135/week-3) for the lesson. **Questions only** hides explanations. **Sample quiz** and **Quizzes** link to practice and assessment information. A citation opens the original URL when supplied and otherwise shows the course source note.

## Prepare a week

Share the permitted slides, readings, assignments and notices for one course together. Include any stopping point the instructor gave in class. You can ask an AI assistant to turn these into a concise lesson, link exercises to the relevant explanations and check the worked answers. A later announcement needs a separate update.

Use [the library schema](model.ts) and [fictional lessons](sample.ts) as references. Use plain text with `$...$` for inline LaTeX, `$$...$$` for display equations and triple backticks for code. Check the dates, source references and solutions. Keep live graded work to metadata, coverage and the official link.

## Run the private reader

Keep course files, private lessons and the key outside the portfolio repository. The default Windows directory for the reader is `%LOCALAPPDATA%\Subjects\winter-2027\reader`. You can select another private directory with `SUBJECTS_READER_DIR`.

The directory needs a `reviewed.json` lesson library and a `reader.key` containing 32 random bytes encoded as 64 lowercase hexadecimal characters. Keep the key private. Run `npm run build`, then `npm run subjects -- preview` and open [the private reader](http://127.0.0.1:3110/subjects). It binds to this computer and requires an owner session. Reload after replacing the lesson library.

The default portfolio uses only the fictional sample. Never include real course materials in its public files or pushes.
