# SRI-18 — SF smoke: --shout flag

Linear: https://linear.app/sriram-manoharan/issue/SRI-18/sf-smoke-shout-flag
No dependencies. Builds on SRI-5's `greet.js` (pure `greet(name)` + CLI entry using
`process.argv[2]`) and `test/greet.test.js` (node:test, unit + CLI via `execFileSync`).

## Approach

- Extend `greet(name, { shout } = {})`: build `Hello, ${name || 'world'}!` as today, return
  `.toUpperCase()` when `shout` is truthy. Existing one-argument calls are unchanged.
- CLI entry: take `args = process.argv.slice(2)`; `shout = args.includes('--shout')`;
  `name = args.find((a) => a !== '--shout')`. This makes the flag position-independent
  (`Ada --shout` and `--shout Ada` both work) and keeps no-flag behaviour identical
  (`name` is still the first argument).
- No dependencies, no arg-parsing library (`util.parseArgs` would also work on Node ≥18.3, but
  `engines` says >=18 and the hand-rolled filter is two lines).

## Files

- `greet.js` — add `shout` option and CLI flag handling.
- `test/greet.test.js` — new cases.
- `README.md` — one usage line for `--shout` (optional, small).

## Tests (added to test/greet.test.js)

- Unit: `greet('Ada', { shout: true }) === 'HELLO, ADA!'`;
  `greet(undefined, { shout: true }) === 'HELLO, WORLD!'`.
- CLI:
  - `node greet.js Ada --shout` → `HELLO, ADA!\n` (AC 1)
  - `node greet.js --shout Ada` → `HELLO, ADA!\n` (flag before name)
  - `node greet.js --shout` → `HELLO, WORLD!\n` (AC 2)
- Existing four tests stay unchanged and must still pass (AC 3). `npm test` green (AC 4).

## Risks

- Unknown flags (e.g. `--loud`) are not in scope; they'd be treated as a name, same as
  today. Not changing that.
- `toUpperCase()` is locale-independent in JS default; fine for the ASCII cases in the AC.
- Empty-string name with `--shout` → `HELLO, WORLD!` (consistent with existing default).
