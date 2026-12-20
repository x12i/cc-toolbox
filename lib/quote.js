'use strict';

function shQuote(value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`;
}

function psQuote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function quoteFor(platform, value) {
  return platform === 'windows' ? psQuote(value) : shQuote(value);
}

module.exports = { shQuote, psQuote, quoteFor };
