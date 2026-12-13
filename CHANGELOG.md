# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [semantic versioning](https://semver.org/).

## [Unreleased]

### Added

- SEO landing pages and path-based routing, with a `404.html` fallback for GitHub Pages deep links.
- Sturm-sequence solver for counting and isolating real polynomial roots.
- Formula reference with 1,580 entries across math, physics, chemistry, statistics, engineering, finance, and astronomy.
- Historical and modern unit conversion covering 304 units.
- Graph analysis with implicit, polar, and parametric curves, parameter sliders, intercepts, extrema, intersections, a value table, CSV regression, and SVG/PNG export.
- Practice spaced repetition with streaks and saved problem sets.
- Storage migrations for IndexedDB data.
- Command palette for keyboard-driven navigation.
- Solve enhancements: systems of equations, tutor mode, share links, LaTeX export and printing, and check-my-work.

### Changed

- Progressive web app manifest and service worker precaching for full offline use.
- Deployment workflow builds and publishes the app to GitHub Pages on every push to `main`.

## [1.0.0] - 2026-12-13

### Added

- React 19 and Fluent UI React v9 interface with a responsive sidebar and bottom tabs, light and dark themes, adjustable text size, and Noto Sans throughout.
- Solve page with typed input, an on-screen math keyboard, photo OCR, handwriting OCR, category override, step-by-step results, alternate forms, copy actions, and IndexedDB history.
- Graph page with multiple functions, custom ranges, zoom, pan, reset, trace, and error feedback.
- Practice page with category selection, difficulty levels, hints, a timer, score chart, mistake review, and saved sessions.
- Tools: unit converter, triangle solver, linear system solver, statistics calculator, matrix calculator, and equation rearranger.
- Offline-first PWA with locally bundled OCR assets.
- Hybrid solver pipeline using Algebrite and nerdamer as fallbacks.
- Unit, component, and Playwright end-to-end tests.

### Changed

- Migrated from npm to pnpm and from Prettier to oxfmt.
- Upgraded all dependencies to their latest versions, with TypeScript pinned to 6.0.3.
