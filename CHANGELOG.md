# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [semantic versioning](https://semver.org/).

## [Unreleased]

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
