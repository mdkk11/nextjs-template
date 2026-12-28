# Agent Rules

- Keep dependencies flowing `app → features → components/lib`; features must not depend on each other, and shared layers must not depend on features. Avoid barrel exports and speculative root `hooks/` or `types/` directories.
- Keep business rules and state transitions pure. Pass values into the model and keep React, Next.js, and I/O at the [boundaries](docs/architecture.md).
- Model mutually exclusive states with discriminated unions. Derive types from their source and validate external data before trusting it. See [code quality](docs/code-quality.md).
- Import `@base-ui/react` only from `src/components/ui/**` and `lucide-react` only from `src/components/icons/**`.
- Add dependencies only for a concrete current requirement.
- Pure logic belongs in Vitest; component rendering and interactions belong in Storybook; critical user flows belong in Playwright.
- Generate Oracle inputs and expected values from the specification independently of production code. Treat rejected valid inputs as failures. See [Testing](docs/testing.md).
- Avoid snapshots. Every lint suppression needs a reason comment. Do not weaken lint, type, or test rules.
- Browser mutations use Route Handlers, not Server Actions by default. Validate untrusted Route Handler input and JSON responses with Zod.
- Read environment variables through `@/lib/env`; never expose secrets with `NEXT_PUBLIC_`. Keep the schema and `.env.example` synchronized when variables are added.
- When adding, removing, or updating GitHub Actions dependencies, run `gh actions-lock`; never edit `.github/workflows/actions.lock` by hand.
- Run `pnpm verify` before completion.
