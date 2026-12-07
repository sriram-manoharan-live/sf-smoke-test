# SRI-23 — SF smoke: --version flag

Linear: https://linear.app/sriram-manoharan/issue/SRI-23/sf-smoke-version-flag
No dependencies. Blocks SRI-24 (README Usage documents every flag). Builds on the merged
`greet.js` (SRI-5/17/18): `greet(name, options)`, `parseArgs(argv) -> { name, greeting }`,
CLI computes `shout` via `argv.includes('--shout')`.

## Approach

- `parseArgs`: add a `--version` branch in the loop, **before** the name fallback, setting
  `version = true` (`continue`, never consumed as a name). Return `{ name, greeting }` plus
  `version: true` only when the flag was seen (`version ? { name, greeting, version } : { name, greeting }`), so every
  existing `deepStrictEqual(parseArgs(...), { name, greeting })` assertion stays valid unchanged
  and `parseArgs(['Ada']).version` is `undefined` (falsy, per AC).
- `--greeting --version`: the existing `--greeting` branch already refuses a `--`-prefixed next
  token, so the loop then reaches `--version` and sets the flag. No change needed there; covered
  by a test.
- CLI entry: check `version` first; if set, `console.log(require('./package.json').version)`
  and return (exit 0, no greeting). The `require` sits inside the CLI branch so importing the
  module for tests doesn't depend on it; path is relative to `greet.js`, so it works from any cwd.
  Otherwise unchanged behaviour.

## Files

- `greet.js` — `--version` in `parseArgs`; version check at top of CLI block.
- `test/greet.test.js` — new tests (below). Existing tests untouched.
- README is SRI-24's job; not touched here.

## Tests (added to test/greet.test.js)

- `const pkg = require('../package.json')`.
- CLI: `run('--version') === pkg.version + '\n'` (AC1, AC4 — derived from package.json, not
  the literal `1.0.0`); also assert `pkg.version` looks like semver (not pinned to `1.0.0`, so
  a version bump doesn't break the test). Exit code 0 is implied by `execFileSync` not throwing.
- CLI: `run('Ada', '--version')`, `run('--version', '--shout')`, `run('--version', 'Ada')`
  → `pkg.version + '\n'` (AC2, precedence regardless of position).
- CLI: `run('--greeting', '--version')` → `pkg.version + '\n'` (AC3).
- Unit: `parseArgs(['--version']).version === true`; `parseArgs(['Ada']).version` falsy;
  `parseArgs(['Ada', '--version']).name === 'Ada'` and `parseArgs(['--version']).name` is
  undefined (never used as name); `parseArgs(['--greeting', '--version'])` →
  `{ name: undefined, greeting: undefined, version: true }` (AC3).
- Regression (AC5): add `run('Ada', '--greeting', 'Hi', '--shout') === 'HI, ADA!\n'`;
  `run() === 'Hello, world!\n'` already exists.
- `npm test` green (AC6).

## Risks / decisions

- Conditional `version` key keeps parseArgs' shape backward compatible for deep-equality
  callers; the alternative (always `version: false`) would require editing ~10 existing
  assertions for no behavioural gain.
- `--greeting=--version` is an explicit value, so it stays a greeting (prints
  `--version, world!`), not a version request. Out of the AC's scope; leaving as-is.
- `--version=x`, `-v` are not supported (not requested); they'd fall through as a name as
  unknown flags do today.
