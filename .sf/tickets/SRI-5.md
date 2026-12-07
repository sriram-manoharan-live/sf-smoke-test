# SRI-5 — SF smoke: greet CLI

Linear: https://linear.app/sriram-manoharan/issue/SRI-5/sf-smoke-greet-cli
No dependencies; repo is bootstrap-only (README, CLAUDE.md, .gitignore). Node v23 locally.

## Approach

- `greet.js` exports a pure `greet(name)` returning `Hello, ${name}!`, defaulting to `world`
  when `name` is undefined or empty.
- When run directly (`require.main === module`), print `greet(process.argv[2])` to stdout.
- CommonJS, no dependencies.

## Files

- `greet.js` — function + CLI entry.
- `package.json` — `name`, `version`, `private: true`, `scripts.test: "node --test"`,
  `engines.node: ">=18"`.
- `test/greet.test.js` — node:test suite.

## Tests (node:test + node:assert)

- Unit: `greet('Ada') === 'Hello, Ada!'`; `greet() === 'Hello, world!'`.
- CLI (spawn `process.execPath greet.js` via `child_process.execFileSync`):
  - `node greet.js Ada` → stdout `Hello, Ada!\n`
  - `node greet.js` → stdout `Hello, world!\n`
- `npm test` runs `node --test`, which auto-discovers `test/*.test.js`.

## Risks

- `node --test` discovery differs across Node versions, but plain `node --test` finds
  `test/*.test.js` on 18–23. Do not use `node --test test/` (Node 21+ treats it as a file and
  fails); if an explicit path is ever needed, use `node --test test/greet.test.js`.
  Keep `engines` at >=18.
- Empty-string argument (`node greet.js ""`): treat as no name → `Hello, world!` (not in AC;
  harmless default).
