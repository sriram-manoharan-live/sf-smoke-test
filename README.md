# SF Smoke Test

Live end-to-end smoke test for the Software Factory: a tiny Node CLI.

## Usage

    node greet.js [name] [--greeting <word>] [--shout] [--version]

- `--greeting <word>` (or `--greeting=<word>`) replaces `Hello`, e.g. `node greet.js Ada --greeting Hi` prints `Hi, Ada!`.
- `--shout` upper-cases the greeting, e.g. `node greet.js --shout Ada` prints `HELLO, ADA!`.
- `--version` prints the version from package.json and exits, ignoring any other arguments, e.g. `node greet.js --version` prints `1.0.0`.
- Flags may come before or after the name.
