# SRI-24 — SF smoke: README Usage documents every greet.js flag

Linear: https://linear.app/sriram-manoharan/issue/SRI-24/sf-smoke-readme-usage-documents-every-greetjs-flag
Depends on SRI-23 (merged, `3600001`): `node greet.js --version` prints `package.json`'s
`version` (`1.0.0`) and takes precedence over everything else. README `## Usage` today documents
only `--greeting` and `--shout`.

## Approach

- **README.md** — docs-only change inside `## Usage`:
  - Synopsis: `node greet.js [name] [--greeting <word>] [--shout] [--version]`.
  - Keep the existing `--greeting` / `--shout` bullets (already in the
    "`--flag` …, e.g. `node greet.js …` prints `…`." shape).
  - Add: ``- `--version` prints the version from package.json and exits, e.g. `node greet.js --version` prints `1.0.0`.``
  - Keep "Flags may come before or after the name."
  - (Advisor) `--shout` example reordered to `node greet.js --shout Ada` so the README shows a
    flag-before-name example; `--greeting` keeps the flag-after-name form.
  - (Code review) Document `--greeting=<word>` and that `--version` ignores other arguments.
- No change to `greet.js`.

## Files

- `README.md` — synopsis + `--version` bullet.
- `test/readme.test.js` (new) — README/CLI sync tests. `test/greet.test.js` untouched.

## Tests (test/readme.test.js)

Helpers: read `README.md`; `usageSection()` = text from `## Usage` up to the next `## ` heading
or EOF (fails if the heading is missing). Examples are parsed from bullets with
``/^- `(--[\w-]+)[^`]*`.*?e\.g\. `node greet\.js ([^`]*)` prints `([^`]*)`/gm`` → `{flag, args, output}`;
args are split on whitespace (examples are kept quote-free; a test asserts no quotes so the naive
split can't silently mis-tokenise).

1. Usage section exists and its synopsis code line starts with `node greet.js [name]` and contains
   `--greeting <word>`, `--shout`, `--version` (AC1).
2. Hard-coded `FLAGS = ['--greeting', '--shout', '--version']`: each appears in the Usage section
   (AC3), and each has its own bullet with a parsed example (AC2).
3. For every parsed example: run `node greet.js <args>` via `execFileSync` and assert
   stdout === stated output + `'\n'` (AC4, AC2). Assert at least 3 examples were found so the
   loop can't pass vacuously.
4. The `--version` example's stated output === `require('../package.json').version` (ticket
   requirement that it matches package.json, independent of the CLI).

`npm test` (`node --test`) picks up the new file automatically (AC5).

## Risks / decisions

- Bumping `package.json` version without updating the README will fail test 4 — intended; that's
  the sync guarantee the ticket asks for.
- Parser is deliberately strict about bullet shape; a future reword that breaks the shape fails
  loudly (examples-found count / per-flag bullet check) rather than silently skipping.
- Section boundary: next `## ` heading, so `###` sub-headings would stay inside Usage.
