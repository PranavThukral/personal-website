# pranavthukral.com

My personal portfolio: work experience, selected projects, a few smaller things, and a way to get in touch. A white canvas with Manrope text and Source Serif accents, built with Next.js 16, React 19, TypeScript, and plain CSS.

The design takes inspiration from the open image galleries and article pages at [ishaand.com](https://www.ishaand.com/), and the personal, restrained feel of [rajan.sh](https://www.rajan.sh/). The implementation, content, and artwork are specific to this portfolio.

## Local development

```sh
npm ci
npm run dev
```

Open http://localhost:3000. `npm run build` builds production, `npm run lint` runs ESLint, and `npx tsc --noEmit` checks TypeScript.

## Content

- `app/portfolio.ts`: profile, work experience, projects, interests, honours, and article text.
- `app/projects/[slug]/page.tsx` and `app/work/[slug]/page.tsx`: individual article pages.
- `app/globals.css`: layout, typography, responsive styles, and reduced-motion/print support.
- `app/components/scroll-rail.tsx`: section navigation with the current section marked while scrolling.
- `app/components/ambient-background.tsx` and its CSS module: a cached character texture and a small cursor spotlight moved with transforms. No continuous render loop or idle redraws; the spotlight stays off for reduced motion, touch devices, hidden tabs, and unfocused windows.
- `app/components/project-artwork.tsx` and its CSS module: coordinated project covers with individual palettes, original product screenshots, and enlarged detail crops. RBC and FOES use complementary brand compositions in `entry-cover.tsx` and `globals.css`.
- `public/shots/`: project screenshots. `public/resume.pdf`: linked résumé.

The selected projects include The Pitch Deck, Coin, BankingBench, and Threadline. Project articles include live demo and GitHub links. The descriptions were checked against their repositories; Coin uses synthetic financial data, BankingBench reports results on its authored task sets, and Threadline prepares replies for review and copying.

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
