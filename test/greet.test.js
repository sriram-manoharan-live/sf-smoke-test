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
