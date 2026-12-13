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

## Features

- **Solve** typed expressions, or capture them with the math keyboard, a photo scan, or handwriting. Results include alternate forms and step-by-step work.
- **Graph** multiple functions with custom ranges, zoom, pan, reset, and trace values.
- **Practice** generated problems across algebra, arithmetic, trigonometry, and calculus, with hints, a timer, a score chart, and mistake review.
- **Tools** for unit conversion, triangle solving, linear systems, statistics, matrices, and rearranging equations.
- **Offline-first** as an installable progressive web app. OCR assets are bundled locally.
- **History and preferences** stored in IndexedDB.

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

## Project structure

```
src/
  engine/     solvers and the LaTeX pipeline
  input/      OCR, ink canvas, image preprocessing
  graph/      chart rendering
  practice/   problem generation and sessions
  storage/    IndexedDB stores
  tools/      converters and calculators
  types/      shared contracts
  ui/         React application (Fluent UI React v9)
tests/        unit, component, and end-to-end tests
```

## Tech stack

React 19, Fluent UI React v9, Vite 8, TypeScript 6, Vitest, Playwright, oxfmt, pnpm, Algebrite, nerdamer, KaTeX, function-plot, Chart.js, tesseract.js, perfect-freehand.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Security

See [SECURITY.md](SECURITY.md) for the disclosure process.

## License

[MIT](LICENSE).
