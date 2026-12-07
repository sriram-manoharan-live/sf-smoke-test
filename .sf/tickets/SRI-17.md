# SRI-17 — SF smoke: --greeting option

Linear: https://linear.app/sriram-manoharan/issue/SRI-17/sf-smoke-greeting-option
No dependencies. Builds on SRI-5's `greet.js` (merged in c402b76).

## Acceptance criteria

1. `node greet.js Ada --greeting Hi` → `Hi, Ada!`
2. `node greet.js --greeting Hey` → `Hey, world!`
3. Behaviour without the option is unchanged (`Hello, Ada!` / `Hello, world!`).
4. `npm test` covers the new cases and passes.

## Approach

- Extend the pure function: `greet(name, greeting = 'Hello')` returns
  `` `${greeting || 'Hello'}, ${name || 'world'}!` ``. Existing calls `greet(name)` are unaffected.
- Add a small exported `parseArgs(argv)` in `greet.js` that walks argv and returns
  `{ name, greeting }`:
  - `--greeting <word>` consumes the next argument as the greeting.
  - `--greeting=<word>` is also accepted (cheap, conventional).
  - The first non-option argument is the name; the option may appear before or after it.
- CLI entry becomes `const { name, greeting } = parseArgs(process.argv.slice(2)); console.log(greet(name, greeting));`
- Hand-roll the parser rather than `node:util.parseArgs`: that API arrived in Node 18.3, but
  `engines` says `>=18`, and the parsing needed here is a few lines.

## Files

- `greet.js` — `greet(name, greeting)`, new `parseArgs(argv)`, CLI entry uses both; export both.
- `test/greet.test.js` — new cases (below); existing cases untouched.
- `README.md` — one usage line showing `--greeting`.

## Tests (node:test, added to `test/greet.test.js`)

- Unit `greet('Ada', 'Hi') === 'Hi, Ada!'`; `greet(undefined, 'Hey') === 'Hey, world!'`;
  `greet('Ada', '') === 'Hello, Ada!'`.
- Unit `parseArgs`: `['Ada','--greeting','Hi']`, `['--greeting','Hi','Ada']`,
  `['--greeting=Hi','Ada']`, `[]`, `['Ada']`.
- CLI: `run('Ada','--greeting','Hi')` → `Hi, Ada!\n` (AC1);
  `run('--greeting','Hey')` → `Hey, world!\n` (AC2);
  `run('--greeting','Hi','Ada')` → `Hi, Ada!\n` (order independence).
- Existing four tests stay as the regression guard for AC3.

## Risks / edge cases

- `--greeting` with no following value (last arg): fall back to `Hello` rather than erroring
  (not in AC; harmless default, consistent with empty name → `world`). Covered by a unit test.
- Unknown flags (e.g. `--foo`) are currently treated as a name; leave that unchanged to stay
  in scope — no general option handling.
- Keep `npm test` as plain `node --test` (see SRI-5 note on `node --test test/` on Node 21+).
