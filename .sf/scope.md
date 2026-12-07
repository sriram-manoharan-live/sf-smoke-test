# SF Smoke Test — scope

## Summary

SF Smoke Test is the live, end-to-end smoke test for the Software Factory: a tiny,
dependency-free Node.js CLI (`greet.js`) that the factory grows one small ticket at a time. The
product itself is deliberately trivial. Its purpose is to push real tickets through every factory
stage (plan → implement → reviews → QA → merge), across parallel stages, dependency edges and
replans, with outputs that are deterministic and cheap to verify. Two runs have completed (5
tickets: SRI-5, SRI-17, SRI-18, SRI-23, SRI-24; 32 passing tests on `main` at `b89a53a`). This
scope records that baseline as a contract and defines the next increments: make the CLI follow
standard command-line conventions (`--help`, usage errors, `--`, exit codes) [4][5][7][8], move
the supported Node range off end-of-life releases [1], and add CI. Each increment stays small
enough to be cut into estimate-1 tickets.

## Users and jobs

| User | Job to be done |
|---|---|
| Factory operator (project author) | Start a run or replan and see every pipeline stage pass or fail for a clear reason, in minutes. Use failures to find factory bugs, not product bugs. |
| Factory agents (planner, implementer, reviewers, QA, combo tester) | Read a ticket, change a few lines, prove each acceptance criterion with a deterministic command and exact expected output, and merge without conflicts. |
| CLI end user (nominal) | Run `node greet.js [name] [options]`, get a greeting, discover options with `--help`, and get a clear error and non-zero exit on bad input. |

## Goals / non-goals

**Goals**
- G1. Keep every behaviour that is already merged stable. Existing tests are the contract.
- G2. Make `greet.js` a well-behaved CLI: `--help`/`-h`, a diagnostic plus non-zero exit on bad
  usage, the `--` terminator, output to stdout and errors to stderr [4][5][7][8].
- G3. Support only maintained Node releases and prove it in CI on each of them [1][10][11].
- G4. Keep the README, `--help` text and CLI behaviour in sync through tests.
- G5. Keep the project a good factory fixture: zero runtime dependencies, no network, test suite
  under 10 s, every ticket estimate 1, at least one dependency edge per plan.

**Non-goals**
- Publishing to npm, a `bin` entry or global install.
- Internationalisation, colour output, config files, environment-variable options.
- Third-party argument parsers (commander, yargs). They would add the project's first dependency
  and change existing parsing rules (see Technical approach).
- ESM or TypeScript migration.

## Requirements

Baseline (already merged; must stay true):

- **R1.** `node greet.js` prints `Hello, world!` and `node greet.js Ada` prints `Hello, Ada!`, each
  followed by a newline, exit 0. An empty name (`""`) is treated as no name. (SRI-5)
- **R2.** `--greeting <word>` and `--greeting=<word>` replace `Hello`. If `--greeting` has no
  value, or the next argument starts with `--`, or the value is empty, the greeting falls back to
  `Hello`. The last `--greeting` wins. (SRI-17)
- **R3.** `--shout` upper-cases the whole output line and may appear anywhere, including more than
  once. (SRI-18)
- **R4.** `--version` prints exactly the `version` field of `package.json`, read at runtime, and
  exits 0. It takes precedence over every other argument, including when written as
  `--greeting --version`. (SRI-23)
- **R5.** The README `## Usage` section documents every flag with an example whose stated output is
  checked by a test that runs it. (SRI-24)
- **R6.** `greet(name, options)` and `parseArgs(argv)` stay exported from `greet.js`, and
  `greet(name, 'Hi')` (string form) keeps working.

New:

- **R7.** `--help` and `-h` print usage to stdout and exit 0, ignoring other arguments. The usage
  text has a synopsis line identical to the README synopsis, one line per option, and an
  `Exit status` section [5][8]. If both `--help` and `--version` are present, the one that comes
  first wins.
- **R8.** An unknown option (any argument that starts with `-`, is not a known option, and comes
  before `--`) makes the CLI print `greet.js: unknown option '<opt>'` and then
  `Try 'node greet.js --help' for more information.` to stderr. Nothing goes to stdout and the
  exit code is 2. The full help is not printed on a usage error [5].
- **R9.** The first `--` ends option parsing. Every later argument is an operand, even if it starts
  with `-`. For example, `node greet.js -- --shout` prints `Hello, --shout!` [7].
- **R10.** More than one name operand is a usage error with the same format as R8
  (`greet.js: too many arguments`), exit 2.
- **R11.** `--shout=<anything>` is a usage error (`greet.js: option '--shout' takes no value`),
  exit 2. R2's lenient handling of a `--greeting` with no value is not changed.
- **R12.** `-v` is not an alias for `--version`. It is an unknown option under R8 [8].
- **R13.** `package.json` `engines.node` is `>=22`, and `.nvmrc` names the active LTS line (24).
  The README states the supported range [1][9][12].
- **R14.** A GitHub Actions workflow runs `npm test` on every push and pull request to `main`, on
  Node 22, 24 and 26 [1][10][11]. It uses `permissions: contents: read` and pins actions to a full
  commit SHA [15].
- **R15.** A test asserts that the README synopsis line is identical to the `--help` synopsis line,
  and that every option listed by `--help` appears in the README Usage section.
- **R16.** `npm test` passes with no network access, makes no writes outside the OS temp
  directory, and finishes in under 10 s on a developer laptop.

## Technical approach

**Architecture.** A single CommonJS file, `greet.js`, keeps three parts:
1. `greet(name, options)`, a pure formatter (unchanged).
2. `parseArgs(argv)`, a pure parser. It returns
   `{ name, greeting, shout, version, help, error }`, where `error` is a usage-error message or
   undefined. Returning errors as data keeps the parser unit-testable without spawning a process.
3. A `main(argv, { stdout, stderr })` that returns an exit code, wrapped by the
   `require.main === module` guard as `process.exitCode = main(...)`. Setting `process.exitCode`
   instead of calling `process.exit()` lets stdout flush. `main` can be tested in-process. The
   existing spawn-based tests keep covering the real binary.

Usage text lives in one exported constant (`USAGE`). `--help` prints it, and the README test
(R15) compares against it.

**Argument parsing: keep the hand-rolled parser (chosen).** Node's built-in `util.parseArgs` has
been stable since v20 [2][14]. In strict mode it rejects unknown options
(`ERR_PARSE_ARGS_UNKNOWN_OPTION`) and handles `--` [2]. It looks like the obvious choice, but it
conflicts with merged behaviour. Probed on Node 23.6.1 in this repo:
- `['--greeting', '--version']` throws `ERR_PARSE_ARGS_INVALID_OPTION_VALUE`, which breaks R4.
- `['--greeting']` throws instead of falling back to `Hello`, which breaks R2.

Using `parseArgs` would mean running it with `strict: false, tokens: true` [2] and rebuilding the
same rules on top of the tokens. That is more code than extending the current 25-line loop.
Decision: extend the existing loop with known-option checks, `--` handling and an operand count.
Revisit `util.parseArgs` only if R2's lenient fallback is ever removed.

*Rejected:* commander/yargs/minimist. They add the first runtime dependency (against G5 and
non-goals) and bring their own parsing rules.

**Conventions adopted.**
- `--help` output and `--version` output go to stdout, exit 0. Diagnostics go to stderr [4][8].
- Usage errors print a one-line diagnostic plus a `Try ... --help` hint, never the full help [5].
- Exit codes: 0 success, 2 usage error. Two codes, documented in `--help` [8].
- `--` follows POSIX Guideline 10 [7]. Options may still come after operands (a GNU extension the
  CLI already relies on) [4][7].
- *Deliberate deviation:* the GNU standard says `--version` output should begin with the program
  name and include copyright lines [6]. R4 and the README test already fix the output as the bare
  version (`1.0.0`), so that stays.

**Testing.** `node:test` + `node:assert` (stable since v20) [3]. `npm test` runs `node --test`,
which finds `test/**/*.js` by default [3]. Do not pass a directory argument. CLI tests spawn
`process.execPath greet.js ...` with `execFileSync`/`spawnSync` and assert exact stdout, stderr and
exit status.

**CI.** `.github/workflows/test.yml` uses `actions/checkout` and `actions/setup-node`
(current major v6) with a `node-version` matrix of `[22, 24, 26]` [10][11]. There is no
`npm install` step because there are no dependencies. If one is ever added, use `npm ci` with the
setup-node `cache: npm` input [10].

## Data and interfaces

**CLI**

```
node greet.js [name] [--greeting <word>] [--shout] [--version] [--help]
```

| Input | stdout | stderr | exit |
|---|---|---|---|
| `node greet.js Ada --greeting Hi --shout` | `HI, ADA!` | — | 0 |
| `node greet.js --version` | `1.0.0` (from package.json) | — | 0 |
| `node greet.js -h` / `--help` | usage text | — | 0 |
| `node greet.js -- --shout` | `Hello, --shout!` | — | 0 |
| `node greet.js --bogus` | — | `greet.js: unknown option '--bogus'` + Try hint | 2 |
| `node greet.js Ada Bob` | — | `greet.js: too many arguments` + Try hint | 2 |
| `node greet.js --shout=yes` | — | `greet.js: option '--shout' takes no value` + Try hint | 2 |

Current behaviour, to be changed by R8–R11 (observed 2026-12-07 on `b89a53a`): `--help` prints
`Hello, --help!`, `--bogus Ada` prints `Hello, --bogus!`, `-- --shout` prints `HELLO, --!`, and
`Ada Bob` prints `Hello, Ada!`. All of them exit 0.

**Module API** (`require('./greet.js')`): `greet(name, options)`, `parseArgs(argv)`,
`main(argv, io) → exitCode`, `USAGE`. `parseArgs` keeps returning `name` and `greeting` with the
same meanings. New fields are additive.

**Files:** `greet.js`, `package.json` (`engines`), `.nvmrc`, `README.md`, `test/greet.test.js`,
`test/readme.test.js`, `.github/workflows/test.yml`.

## Security, privacy, compliance

- No network, filesystem writes, secrets or personal data. The only file read is `package.json`
  via `require`.
- Supply chain: zero runtime and dev dependencies. Keep it that way (G5). CI uses
  least-privilege `GITHUB_TOKEN` permissions and SHA-pinned third-party actions [15].
- `engines` is advisory. npm only warns, unless `engine-strict` is set [9]. The supported range is
  enforced by the CI matrix, not by npm.
- The name and greeting are echoed verbatim, so a name containing terminal escape sequences is
  printed as given. This is acceptable for a local CLI and stays out of scope. Do not add
  sanitising that would change R1–R3 output.
- Node 18 and 20 are past end-of-life (2025-04-30 and 2026-04-30) and get no security fixes [1].
  This is the reason for R13.

## Risks and open questions

1. **Hardening changes behaviour scripts may rely on.** `--bogus` currently succeeds.
   *Recommendation:* accept the change. The only consumers are the factory's own tests. Bump
   `package.json` to `1.1.0` in the M1 ticket that lands R8, and update the README `--version`
   example in the same ticket (the README test enforces this).
2. **Should `--greeting` with no value become a usage error too?** *Recommendation:* no. It is
   merged, tested behaviour (R2). Changing it would also be the only reason to switch to
   `util.parseArgs`.
3. **Should extra names be joined (`Hello, Ada Bob!`) instead of rejected?** *Recommendation:*
   reject (R10). It is simpler, explicit, and users who want both can quote them
   (`"Ada Bob"`).
4. **Node 22 reaches end-of-life on 2027-04-30** [1]. *Recommendation:* support `>=22` now, and
   open a ticket in April 2027 to raise it to `>=24` and drop 22 from the matrix. Node moves to
   one major release per year from v27 [13].
5. **CI minutes on a private repo.** A 3-job matrix with no install step takes well under a minute
   per push. *Recommendation:* proceed.
6. **Parallel tickets editing the same files** (`greet.js`, `README.md`, both test files) cause
   merge conflicts in combo and `sync_main`. *Recommendation:* serialise the M1 tickets that touch
   `parseArgs` through dependency edges. Run M2 (CI, engines) in parallel with M1, because it
   touches different files.
7. **The author's description is one line.** This scope treats "a tiny Node CLI that exercises the
   factory" as the goal and proposes conventional-CLI work as the next increment.
   *Recommendation:* the author confirms or redirects the work through
   `sf project replan local-sf-smoke --goal …`.

## Milestones

**M0 — Baseline (done).** SRI-5, SRI-17, SRI-18, SRI-23, SRI-24 merged.
*Acceptance:* R1–R6 hold. `npm test` passes (32 tests) on `main` at `b89a53a`.

**M1 — Standard CLI conventions** (R7–R12). Cut as dependent, estimate-1 tickets:
(a) `main()` + exit codes + stderr diagnostics + unknown-option error (R8, R12) →
(b) `--` terminator and too-many-arguments (R9, R10) and `--shout=` error (R11) →
(c) `--help`/`-h` with `USAGE` (R7).
*Acceptance:* every row of the CLI table under Data and interfaces is a passing test with exact
stdout, stderr and exit status. Every R1–R6 test still passes unchanged. `package.json` version
is `1.1.0`.

**M2 — Supported Node and CI** (R13, R14, R16). Can run in parallel with M1.
*Acceptance:* `engines.node` is `>=22`, `.nvmrc` is `24`, and the README states the range. The
workflow runs on push and pull request with jobs for 22, 24 and 26, all green, with
`permissions: contents: read` and SHA-pinned actions. The suite runs in under 10 s locally.

**M3 — Docs in sync** (R5, R15). Depends on M1(c).
*Acceptance:* the README synopsis includes `[--help]` and equals the `--help` synopsis line
(tested). The README documents `--help`, `--`, exit status 2 and the supported Node range. Each
README example still runs and matches its stated output. `npm test` passes.

## References

[1] Node.js Release schedule (schedule.json) — https://raw.githubusercontent.com/nodejs/Release/main/schedule.json
[2] Node.js docs: util.parseArgs — https://nodejs.org/api/util.html#utilparseargsconfig
[3] Node.js docs: Test runner (node:test) — https://nodejs.org/api/test.html
[4] GNU Coding Standards §4.8, Standards for Command Line Interfaces — https://www.gnu.org/prep/standards/html_node/Command_002dLine-Interfaces.html
[5] GNU Coding Standards §4.8.2, --help — https://www.gnu.org/prep/standards/html_node/_002d_002dhelp.html
[6] GNU Coding Standards §4.8.1, --version — https://www.gnu.org/prep/standards/html_node/_002d_002dversion.html
[7] The Open Group, Utility Conventions (Utility Syntax Guidelines, Guideline 10) — https://pubs.opengroup.org/onlinepubs/7908799/xbd/utilconv.html
[8] Command Line Interface Guidelines (clig.dev) — https://clig.dev/
[9] npm docs: package.json engines — https://docs.npmjs.com/cli/v10/configuring-npm/package-json#engines
[10] actions/setup-node — https://github.com/actions/setup-node
[11] GitHub Docs: Running variations of jobs in a workflow (matrix) — https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs
[12] Node.js Releases — https://nodejs.org/en/about/releases/
[13] Evolving the Node.js Release Schedule — https://nodejs.org/blog/announcements/evolving-the-nodejs-release-schedule
[14] pkgjs/parseargs (util.parseArgs reference implementation) — https://github.com/pkgjs/parseargs
[15] GitHub Docs: Security hardening for GitHub Actions — https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions
