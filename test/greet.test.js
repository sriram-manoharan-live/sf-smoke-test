'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { greet, parseArgs } = require('../greet.js');
const pkg = require('../package.json');

const script = path.join(__dirname, '..', 'greet.js');
const run = (...args) =>
  execFileSync(process.execPath, [script, ...args], { encoding: 'utf8' });

test('greet(name) greets the name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('greet() defaults to world', () => {
  assert.strictEqual(greet(), 'Hello, world!');
  assert.strictEqual(greet(''), 'Hello, world!');
});

test('node greet.js Ada prints Hello, Ada!', () => {
  assert.strictEqual(run('Ada'), 'Hello, Ada!\n');
});

test('node greet.js prints Hello, world!', () => {
  assert.strictEqual(run(), 'Hello, world!\n');
});

test('greet(name, { shout: true }) upper-cases the greeting', () => {
  assert.strictEqual(greet('Ada', { shout: true }), 'HELLO, ADA!');
  assert.strictEqual(greet(undefined, { shout: true }), 'HELLO, WORLD!');
  assert.strictEqual(greet('Ada', {}), 'Hello, Ada!');
  assert.strictEqual(greet('Ada', { shout: false }), 'Hello, Ada!');
});

test('greet(name, null) does not throw and does not shout', () => {
  assert.strictEqual(greet('Ada', null), 'Hello, Ada!');
});

test('node greet.js Ada --shout prints HELLO, ADA!', () => {
  assert.strictEqual(run('Ada', '--shout'), 'HELLO, ADA!\n');
});

test('node greet.js --shout Ada prints HELLO, ADA! (flag before name)', () => {
  assert.strictEqual(run('--shout', 'Ada'), 'HELLO, ADA!\n');
});

test('node greet.js --shout prints HELLO, WORLD!', () => {
  assert.strictEqual(run('--shout'), 'HELLO, WORLD!\n');
});

test('node greet.js --shout Ada --shout prints HELLO, ADA! (repeated flag)', () => {
  assert.strictEqual(run('--shout', 'Ada', '--shout'), 'HELLO, ADA!\n');
});

test('greet(name, greeting) replaces Hello', () => {
  assert.strictEqual(greet('Ada', 'Hi'), 'Hi, Ada!');
  assert.strictEqual(greet(undefined, 'Hey'), 'Hey, world!');
  assert.strictEqual(greet('Ada', ''), 'Hello, Ada!');
});

test('greet(name, { greeting, shout }) combines both options', () => {
  assert.strictEqual(greet('Ada', { greeting: 'Hi', shout: true }), 'HI, ADA!');
});

test('parseArgs handles name and --greeting in any order', () => {
  assert.deepStrictEqual(parseArgs([]), { name: undefined, greeting: undefined });
  assert.deepStrictEqual(parseArgs(['Ada']), { name: 'Ada', greeting: undefined });
  assert.deepStrictEqual(parseArgs(['Ada', '--greeting', 'Hi']), { name: 'Ada', greeting: 'Hi' });
  assert.deepStrictEqual(parseArgs(['--greeting', 'Hi', 'Ada']), { name: 'Ada', greeting: 'Hi' });
  assert.deepStrictEqual(parseArgs(['--greeting=Hi', 'Ada']), { name: 'Ada', greeting: 'Hi' });
});

test('parseArgs ignores --shout when finding the name', () => {
  assert.deepStrictEqual(parseArgs(['--shout', 'Ada']), { name: 'Ada', greeting: undefined });
  assert.deepStrictEqual(parseArgs(['Ada', '--shout']), { name: 'Ada', greeting: undefined });
});

test('parseArgs: --greeting without a value falls back to Hello', () => {
  const parsed = parseArgs(['Ada', '--greeting']);
  assert.deepStrictEqual(parsed, { name: 'Ada', greeting: undefined });
  assert.strictEqual(greet(parsed.name, parsed.greeting), 'Hello, Ada!');
});

test('parseArgs: --greeting does not consume a following option as its value', () => {
  assert.deepStrictEqual(parseArgs(['Ada', '--greeting', '--greeting=Hi']), { name: 'Ada', greeting: 'Hi' });
  assert.deepStrictEqual(parseArgs(['--greeting', '--foo']), { name: '--foo', greeting: undefined });
  assert.strictEqual(run('Ada', '--greeting', '--greeting=Hi'), 'Hi, Ada!\n');
});

test('parseArgs: empty --greeting= falls back to Hello; last --greeting wins', () => {
  const empty = parseArgs(['--greeting=', 'Ada']);
  assert.deepStrictEqual(empty, { name: 'Ada', greeting: '' });
  assert.strictEqual(greet(empty.name, empty.greeting), 'Hello, Ada!');
  assert.deepStrictEqual(parseArgs(['--greeting', 'Hi', '--greeting=Hey', 'Ada']), { name: 'Ada', greeting: 'Hey' });
});

test('node greet.js Ada --greeting Hi prints Hi, Ada!', () => {
  assert.strictEqual(run('Ada', '--greeting', 'Hi'), 'Hi, Ada!\n');
});

test('node greet.js --greeting Hey prints Hey, world!', () => {
  assert.strictEqual(run('--greeting', 'Hey'), 'Hey, world!\n');
});

test('node greet.js --greeting Hi Ada prints Hi, Ada!', () => {
  assert.strictEqual(run('--greeting', 'Hi', 'Ada'), 'Hi, Ada!\n');
});

test('node greet.js --greeting=Hi Ada prints Hi, Ada!', () => {
  assert.strictEqual(run('--greeting=Hi', 'Ada'), 'Hi, Ada!\n');
});

test('node greet.js --greeting Hi --shout Ada prints HI, ADA!', () => {
  assert.strictEqual(run('--greeting', 'Hi', '--shout', 'Ada'), 'HI, ADA!\n');
});

const versionOutput = `${pkg.version}\n`;

test('node greet.js --version prints the package.json version', () => {
  assert.match(pkg.version, /^\d+\.\d+\.\d+/);
  assert.strictEqual(run('--version'), versionOutput);
});

test('--version takes precedence over name and other flags', () => {
  assert.strictEqual(run('Ada', '--version'), versionOutput);
  assert.strictEqual(run('--version', 'Ada'), versionOutput);
  assert.strictEqual(run('--version', '--shout'), versionOutput);
  assert.strictEqual(run('--greeting', 'Hi', '--version', '--shout', 'Ada'), versionOutput);
});

test('--greeting --version prints the version', () => {
  assert.strictEqual(run('--greeting', '--version'), versionOutput);
  assert.deepStrictEqual(parseArgs(['--greeting', '--version']), {
    name: undefined,
    greeting: undefined,
    version: true,
  });
});

test('parseArgs reports version only when --version is present', () => {
  assert.strictEqual(parseArgs(['--version']).version, true);
  assert.strictEqual(parseArgs(['--version']).name, undefined);
  assert.ok(!parseArgs(['Ada']).version);
  assert.strictEqual(parseArgs(['Ada', '--version']).name, 'Ada');
});

test('existing behaviour is unchanged by --version support', () => {
  assert.strictEqual(run('Ada', '--greeting', 'Hi', '--shout'), 'HI, ADA!\n');
  assert.strictEqual(run(), 'Hello, world!\n');
});
