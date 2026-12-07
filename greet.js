#!/usr/bin/env node
'use strict';

// options may be a greeting string (SRI-17 form) or { greeting, shout } (SRI-18 form).
function greet(name, options) {
  const opts = typeof options === 'string' ? { greeting: options } : options || {};
  const greeting = `${opts.greeting || 'Hello'}, ${name || 'world'}!`;
  return opts.shout ? greeting.toUpperCase() : greeting;
}

function parseArgs(argv) {
  let name;
  let greeting;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--shout') {
      continue;
    } else if (arg === '--greeting') {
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
  const argv = process.argv.slice(2);
  const { name, greeting } = parseArgs(argv);
  const shout = argv.includes('--shout');
  console.log(greet(name, { greeting, shout }));
}

module.exports = { greet, parseArgs };
