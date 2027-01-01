# Contributing to VibeTube

Start with the [local guide](README.md#local-development). The interface is currently in Russian. Please preserve existing copy and layout unless your change specifically addresses them.

## Before opening a pull request

1. Check for an existing issue. Describe the affected route, browser, expected behavior and a minimal reproduction with synthetic data. Report sensitive problems [privately](SECURITY.md).
2. Branch from the latest main. Keep each change focused. Use Node 24 and npm inside `VibeTube/`. Commit the npm lockfile with dependency changes.
3. Add a regression test under `VibeTube/tests/`. For a database change, write a new migration and exercise it against the empty local baseline. Never edit a deployed migration in place. Keep the generated TypeScript contract in sync.
4. Run `npm run check`. If you change the assistant, run the Deno check described in the README. For interface work, verify desktop and mobile widths, keyboard navigation and reduced motion.
5. Explain what changed, how to test it and any deployment order or rollback concerns. Include before/after screenshots for visual changes. Redact personal data, tokens, logs and project identifiers.

Only contribute material you have permission to publish. Identify external code and assets, including license and source. Contributions of original code should be compatible with the [MIT License](LICENSE). Discuss substantial contributions with the maintainer first.
