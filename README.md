# pranavthukral.com

My personal portfolio, built with Next.js 16, React 19, TypeScript and plain CSS. Blue ink on warm white paper, with Source Serif headings, Manrope body text and a handwritten note in Caveat. The goose plays guitar.

The design takes inspiration from the open image galleries and article pages at [ishaand.com](https://www.ishaand.com/), and the personal, restrained feel of [rajan.sh](https://www.rajan.sh/). The implementation, content, and artwork are specific to this portfolio.

## Local development

```sh
npm ci
npm run dev
```

Open http://localhost:3000. `npm run build` builds production, `npm run lint` runs ESLint, and `npx tsc --noEmit` checks TypeScript.

## Content

- `app/portfolio.ts` holds the profile, experience, projects, honours and article text. The home page opens with RBC and FOES, followed by seven projects. A project’s `changes` are its dated “What changed” notes, shown at the end of its page. `/about` includes honours and the contact form.
- `app/projects/[slug]/page.tsx` and `app/work/[slug]/page.tsx`: individual article pages.
- `app/projects/miscell-demo/checker.tsx` checks a spreadsheet in the browser. `public/miscell/checker/worker.js` loads Python through [Pyodide](https://pyodide.org) from jsDelivr on the first check, then runs Miscell’s own code from `checker.zip`. Rebuild that file in the Miscell repository with `python -m tools.package_browser "<this repo>/public/miscell/checker/checker.zip"`. The wheels beside it come from PyPI, unchanged.
- `app/projects/robot-demo/` runs the WATonomous navigation nodes. Rebuild `public/robot/navigation.wasm` with `make wasm` in `web/` of the `wato_asd_training` repository, then copy it over from `web/build/`.
- `app/globals.css`: layout, typography, responsive styles, and reduced-motion/print support.
- `app/components/scroll-rail.tsx` tracks the current section on article pages.
- Click the goose to loop a fingerpicked arpeggio at 75 bpm. Click again or switch tabs to stop. Each new play cycles through G, D, Em and Cmaj7. `app/components/guitar-goose.tsx` loads each loop from `public/goose-guitar/` only when requested. The illustration is in `public/goose.png`.
- `app/components/sidebar.tsx` keeps the intro and contact links in view on desktop. On small screens the intro sits above the gallery and the navigation stays at the top.
- `app/components/gallery-artwork.tsx` pairs project screenshots with a chart from the Execution Lab baseline simulation and an illustration of WATonomous path planning.
- `app/components/project-artwork.tsx` and its CSS module: coordinated project covers with individual palettes, original product screenshots, and enlarged detail crops. RBC and FOES use complementary brand compositions in `entry-cover.tsx` and `globals.css`.
- `public/shots/`: project screenshots. `public/resume.pdf`: linked résumé.

The gallery features Miscell, The Pitch Deck, Coin, BankingBench, Threadline, Execution Lab and WATonomous. The articles link to project repositories and available demos. Coin uses made-up accounts and real stock prices, BankingBench reports results on its authored task sets, and Threadline prepares replies for review and copying.

The contact form opens a prefilled draft in the visitor's email app. It does not submit to a server or claim to send an email. No credentials or external mail service are required.

The Foes mark in `public/logos/foes.svg` comes from the official [Foes website](https://foes.co/). The GitHub photo is served locally in `public/github-avatar.png`.

## Preserved spreadsheet version

The complete interactive spreadsheet portfolio is saved at commit `eef0acaad7dfd0236ee3e931538930ba87b2a24c` on the local branch `archive/spreadsheet-2026-11-15`.

To open that version in a separate folder while keeping the redesign here:

```sh
git worktree add "../Personal Website Spreadsheet" archive/spreadsheet-2026-11-15
```

A verified, standalone Git bundle is also saved locally at `deliverables/spreadsheet-2026-11-15.bundle`. The `deliverables` directory is intentionally ignored. To restore that backup into a new folder:

```sh
git clone -b archive/spreadsheet-2026-11-15 deliverables/spreadsheet-2026-11-15.bundle "../Spreadsheet Backup"
```

Production deploys from `main` through the existing Vercel GitHub integration.
