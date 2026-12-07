#!/usr/bin/env node
'use strict';

function greet(name, greeting) {
  return `${greeting || 'Hello'}, ${name || 'world'}!`;
}

function parseArgs(argv) {
  let name;
  let greeting;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--greeting') {
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        greeting = next;
        i++;
      }
    } else if (arg.startsWith('--greeting=')) {
      greeting = arg.slice('--greeting='.length);
    } else if (name === undefined) {
      name = arg;
    }
  }
  return { name, greeting };
}

if (require.main === module) {
  const { name, greeting } = parseArgs(process.argv.slice(2));
  console.log(greet(name, greeting));
}

module.exports = { greet, parseArgs };
