#!/usr/bin/env node
'use strict';

const { run } = require('../lib/cli');
const { fail } = require('../lib/utils');

run(process.argv.slice(2))
  .then((code) => {
    process.exit(code || 0);
  })
  .catch((err) => {
    fail(err.message || String(err));
    process.exit(1);
  });
