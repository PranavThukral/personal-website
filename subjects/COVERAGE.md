# Subjects reader checks

The browser tests use fictional lessons and disposable credentials. They exercise the reader without connecting to university accounts.

- `npm run test:reader` covers the current month, five course overviews, separate week articles, assessment links, source notes, navigation, keyboard controls, copying a problem, MathML and printing with solutions closed. It also checks that the former status page returns 404. The desktop and phone screenshots use 1440 × 900 and 390 × 844 viewports.
- `npm run test:access` starts a separate local production server. It checks direct routes including source notes, sign-in, sign-out, origin validation, private response headers and the absence of test markers in client scripts and server logs.

Run `npm run lint`, `npx tsc --noEmit` and `npm run build` first. Set `$env:PW_CHANNEL='chrome'` in PowerShell if using installed Chrome. Run the access test, then start the fictional sample with `npm run start -- -H 127.0.0.1 -p 3107` and run the reader test in a separate terminal.

Actual course coverage, student study time and weekly preparation effort have not been measured. The reader only knows about materials and dates provided for the lesson.
