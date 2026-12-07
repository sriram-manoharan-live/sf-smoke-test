#!/usr/bin/env node
'use strict';

function greet(name, options) {
  const greeting = `Hello, ${name || 'world'}!`;
  return options?.shout ? greeting.toUpperCase() : greeting;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const shout = args.includes('--shout');
  const name = args.find((a) => a !== '--shout');
  console.log(greet(name, { shout }));
}

module.exports = { greet };
