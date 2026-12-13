<p align="center">
  <img src="public/favicon.svg" width="72" height="72" alt="Kalveriel" />
</p>

<h1 align="center">Kalveriel</h1>

<p align="center">
  An offline-first math solver with step-by-step explanations, graphing, practice, and a tools suite.
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-00A6A6.svg" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6.0-3178C6.svg" />
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB.svg" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF.svg" />
  <img alt="PWA" src="https://img.shields.io/badge/PWA-offline--first-00A6A6.svg" />
</p>

<p align="center">
  <a href="https://richie-rich90454.github.io/math-solving/">Live app</a>
</p>

## Features

- **Solve** typed expressions, or capture them with the math keyboard, a photo scan, or handwriting. Handles single equations and systems of equations, and every result includes alternate forms and step-by-step work. A tutor mode explains each step, share links reopen a solution, results export to LaTeX or print, and check-my-work verifies a submitted answer.
- **Graph** explicit functions plus implicit, polar, and parametric curves, with range controls, zoom, pan, trace, and sliders for parameters. The analysis panel reports intercepts, extrema, and intersections, and a value table lists sampled points. Paste CSV data to fit a regression, and export the chart as SVG or PNG.
- **Practice** generated problems with spaced repetition, streaks, and saved problem sets, alongside hints, a timer, a score chart, and mistake review.
- **Formulas** a reference of 1,580 entries across math, physics, chemistry, statistics, engineering, finance, and astronomy.
- **Tools** for unit conversion with 304 historical and modern units, matrices, geometry (triangles), number theory, probability distributions, and finance.
- **Offline-first** as an installable progressive web app. OCR assets are bundled locally, so the app keeps working without a network.
- **Privacy** everything stays on your device. History, preferences, and practice state live in IndexedDB, and nothing is uploaded.

## Quick start

Requirements: Node 22 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

Open the printed local URL. The app also works as an installable PWA after a production build.

## Scripts

| Script                  | Purpose                                    |
| ----------------------- | ------------------------------------------ |
| `pnpm dev`              | Start the development server               |
| `pnpm build`            | Type-check and build the production bundle |
| `pnpm preview`          | Preview the production build               |
| `pnpm test`             | Run unit and component tests with Vitest   |
| `pnpm test:e2e`         | Run end-to-end tests with Playwright       |
| `pnpm format`           | Format the repository with oxfmt           |
| `pnpm format:check`     | Check formatting without writing           |
| `pnpm assets:tesseract` | Refresh the bundled OCR assets             |
| `pnpm icons:generate`   | Regenerate the PWA icons                   |

## Project structure

```
src/
  engine/     solvers and the LaTeX pipeline
  formulas/   formula reference entries
  graph/      chart rendering, analysis, CSV regression, export
  input/      OCR, ink canvas, image preprocessing
  practice/   problem generation, sessions, and spaced repetition
  storage/    IndexedDB stores and migrations
  tools/      converters and calculators
  content/    static content pages
  types/      shared contracts
  ui/         React application (Fluent UI React v9)
tests/        unit, component, and end-to-end tests
```

## Tech stack

React 19, Fluent UI React v9, Vite 8, TypeScript 6, Vitest, Playwright, oxfmt, pnpm, Algebrite, nerdamer, KaTeX, MathLive, function-plot, Chart.js, tesseract.js, perfect-freehand, vite-plugin-pwa.

## Author

Richard Jiang ([richie-rich90454](https://github.com/richie-rich90454)).

## Deploy

The app is published to GitHub Pages at <https://richie-rich90454.github.io/math-solving/>. The `.github/workflows/deploy.yml` workflow builds and deploys on every push to `main` (or on manual dispatch), using path routing with a `404.html` fallback so deep links resolve. Tagged releases (`v*`) are published by `.github/workflows/release.yml`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Security

See [SECURITY.md](SECURITY.md) for the disclosure process.

## License

[MIT](LICENSE).
