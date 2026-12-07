# SF Smoke Test

Live end-to-end smoke test for the Software Factory: a tiny Node CLI.

## Usage

    node greet.js [name] [--greeting <word>] [--shout]

- `--greeting <word>` replaces `Hello`, e.g. `node greet.js Ada --greeting Hi` prints `Hi, Ada!`.
- `--shout` upper-cases the greeting, e.g. `node greet.js Ada --shout` prints `HELLO, ADA!`.
- Flags may come before or after the name.
