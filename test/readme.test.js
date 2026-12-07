'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const pkg = require('../package.json');

const root = path.join(__dirname, '..');
const script = path.join(root, 'greet.js');
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8').replace(/\r\n/g, '\n');

const FLAGS = ['--greeting', '--shout', '--version'];

function usageSection() {
  const match = readme.match(/^## Usage[ \t]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m);
  assert.ok(match, 'README.md must have a "## Usage" section');
  return match[1];
}

// Bullets look like: - `--flag ...` description, e.g. `node greet.js <args>` prints `<output>`.
function examples() {
  const re = /^- `(--[\w-]+)[^`]*`.*?e\.g\. `node greet\.js ([^`]*)` prints `([^`]*)`/gm;
  return [...usageSection().matchAll(re)].map((m) => ({
    flag: m[1],
    command: m[2],
    args: m[2].split(/\s+/).filter(Boolean),
    output: m[3],
  }));
}

test('README Usage synopsis covers every flag', () => {
  const synopsis = usageSection()
    .split('\n')
    .find((line) => /^\s+node greet\.js /.test(line));
  assert.ok(synopsis, 'Usage must contain an indented synopsis line');
  assert.ok(synopsis.trim().startsWith('node greet.js [name]'));
  assert.ok(synopsis.includes('[--greeting <word>]'));
  assert.ok(synopsis.includes('[--shout]'));
  assert.ok(synopsis.includes('[--version]'));
});

test('README Usage gives each flag a bullet with an example', () => {
  const found = examples();
  for (const flag of FLAGS) {
    assert.ok(
      found.some((ex) => ex.flag === flag && ex.args.includes(flag)),
      `Usage must have a bullet for ${flag} with an example using it`
    );
  }
});

test('every README example runs and prints exactly the stated output', () => {
  const found = examples();
  assert.ok(found.length >= FLAGS.length, 'expected at least one example per flag');
  const flagBullets = usageSection().match(/^- `--/gm) || [];
  assert.strictEqual(found.length, flagBullets.length, 'every flag bullet must parse as an example');
  for (const ex of found) {
    const line = usageSection().split('\n').find((l) => l.includes(`\`node greet.js ${ex.command}\``));
    assert.strictEqual((line.match(/`node greet\.js /g) || []).length, 1, `one example per bullet: ${line}`);
  }
  for (const ex of found) {
    assert.ok(!/['"]/.test(ex.command), `example must be quote-free: ${ex.command}`);
  }
  for (const ex of found) {
    const stdout = execFileSync(process.execPath, [script, ...ex.args], { encoding: 'utf8' });
    assert.strictEqual(stdout, `${ex.output}\n`, `node greet.js ${ex.command}`);
  }
});

test('FLAGS matches the flags greet.js actually handles', () => {
  const source = fs.readFileSync(script, 'utf8');
  const cliFlags = new Set([...source.matchAll(/(['"`])(--[a-z][\w-]*)=?\1/g)].map((m) => m[2]));
  assert.deepStrictEqual([...cliFlags].sort(), [...FLAGS].sort());
});

test('README --version example output matches package.json', () => {
  const ex = examples().find((e) => e.flag === '--version');
  assert.ok(ex, 'README must have a --version example');
  assert.strictEqual(ex.output, pkg.version);
});
