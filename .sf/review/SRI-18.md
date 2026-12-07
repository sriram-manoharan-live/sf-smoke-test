- [low] greet.js:12 — Arguments that look like flags but aren't `--shout` are treated as the name. `node greet.js -- --shout` prints `HELLO, --!`, so `--` becomes the name while shouting still turns on. `node greet.js --shout=true` prints `Hello, --shout=true!`. The ticket doesn't cover either case, and before this change any first argument was already used as the name. — Fix: skip arguments that start with `--` when picking the name, or switch to `util.parseArgs`. Neither is needed for this ticket; this could be a follow-up ticket.
- [low] greet.js:6 — The new `?.` syntax crashes on Node 12 with a `SyntaxError`, and Node 12 is this machine's default `node` (`/usr/local/bin/node`, v12.18.3). Before this change `greet.js` ran on Node 12. `engines` requires Node 18 or later, so this isn't a defect, but running `node greet.js` from a plain shell here now crashes. — Fix: none needed. Optionally write `options && options.shout`.

What I checked:
- **Acceptance criteria:** I ran `npm test` on Node 18.20.3 and all 10 tests pass, including the 4 that were already there. `node greet.js Ada --shout` prints `HELLO, ADA!`. `--shout Ada` and `--shout` on its own also behave as the ticket asks. Without the flag the name is still the first argument, so existing behaviour is unchanged.
- **Edge cases with no problem:** a repeated flag, an empty-string name, `greet(name, null)`, a name given in two words (only the first word is used, as before), and `ß` (prints `HELLO, SS!`).
- **Security:** nothing found. The output goes to the console, there's no shell, and no input is passed to `eval`.
- **Tests:** the new cases cover each acceptance criterion and the flag placed before the name, through both the function and the command line.

VERDICT: PASS
