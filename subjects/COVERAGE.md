# Subjects reader checks

The browser tests cover public EC140 pages and a separate set of fictional lessons. They run without connecting to university accounts.

- `npm run test:reader` covers the current month, five course overviews, separate week articles, assessment links, source notes, navigation, keyboard controls, copying a problem, MathML and printing with solutions closed. It also checks that the former status page returns 404. The desktop and phone screenshots use 1440 × 900 and 390 × 844 viewports.
- `npm run test:access` starts a local production server. It checks direct anonymous access to Subjects, EC140, the outline and source notes, verifies the old session endpoint is gone and follows links at both viewport widths.

Run `npm run lint`, `npx tsc --noEmit` and `npm run build` first. Set `$env:PW_CHANNEL='chrome'` in PowerShell if using installed Chrome. Run the access test, then start the fictional sample with `npm run subjects -- sample` and run the reader test in a separate terminal.

Actual course coverage, student study time and weekly preparation effort have not been measured. The reader only knows about materials and dates provided for the lesson.
