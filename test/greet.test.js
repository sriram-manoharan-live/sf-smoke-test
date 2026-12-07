'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { greet } = require('../greet.js');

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
