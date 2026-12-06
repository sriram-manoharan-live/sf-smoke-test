#!/usr/bin/env node
'use strict';

function greet(name) {
  return `Hello, ${name || 'world'}!`;
}

if (require.main === module) {
  console.log(greet(process.argv[2]));
}

module.exports = { greet };
