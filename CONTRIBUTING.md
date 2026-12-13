# Contributing to Kalveriel

Thanks for taking the time to contribute. This guide covers the setup, the standards, and the review process.

## Development setup

Requirements: Node 22 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

## Before you open a pull request

Run the full gate locally:

```bash
pnpm exec tsc --noEmit
pnpm test -- --run
pnpm test:e2e
pnpm build
pnpm format:check
```

If Playwright browsers are missing, install them once with `pnpm exec playwright install chromium`.

## Coding standards

- TypeScript strict mode is enforced.
- Use 4-space indentation and let oxfmt format the code (`pnpm format`).
- Local module imports end in `.js`, matching the compiled ESM layout.
- Keep the solver and tool layers framework-agnostic. React lives under `src/ui`.
- New logic needs a test. Bug fixes need a regression test.
- Do not silence errors with empty `catch` blocks or `any` casts unless there is a documented reason.

## Commit messages

Use short imperative subjects, optionally with a conventional prefix:

```
feat: add matrix inverse
fix: keep SSA second solution
test: cover graph ranges
chore: update dependencies
```

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Keep each pull request focused on one change.
3. Describe the problem, the approach, and how it was verified.
4. Link related issues.
5. Make sure the gate above passes.

## Reporting bugs and requesting features

Use the issue templates in `.github/ISSUE_TEMPLATE`. Include a minimal reproduction for bugs.

## Security

Do not open a public issue for a vulnerability. Follow [SECURITY.md](SECURITY.md).

## License

By contributing you agree that your contributions are licensed under the [MIT License](LICENSE).
