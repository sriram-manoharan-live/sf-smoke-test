'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { greet, parseArgs } = require('../greet.js');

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

test('greet(name, greeting) replaces Hello', () => {
  assert.strictEqual(greet('Ada', 'Hi'), 'Hi, Ada!');
  assert.strictEqual(greet(undefined, 'Hey'), 'Hey, world!');
  assert.strictEqual(greet('Ada', ''), 'Hello, Ada!');
});

test('parseArgs handles name and --greeting in any order', () => {
  assert.deepStrictEqual(parseArgs([]), { name: undefined, greeting: undefined });
  assert.deepStrictEqual(parseArgs(['Ada']), { name: 'Ada', greeting: undefined });
  assert.deepStrictEqual(parseArgs(['Ada', '--greeting', 'Hi']), { name: 'Ada', greeting: 'Hi' });
  assert.deepStrictEqual(parseArgs(['--greeting', 'Hi', 'Ada']), { name: 'Ada', greeting: 'Hi' });
  assert.deepStrictEqual(parseArgs(['--greeting=Hi', 'Ada']), { name: 'Ada', greeting: 'Hi' });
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
