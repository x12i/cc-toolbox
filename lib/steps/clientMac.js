'use strict';

module.exports = [
  {
    name: 'Install Cursor IDE (Homebrew cask)',
    cmd: 'if command -v brew >/dev/null 2>&1; then brew install --cask cursor; else echo "brew not found, skipping"; exit 1; fi',
    optional: true,
    note: 'Requires Homebrew (https://brew.sh). If missing, download Cursor manually from https://cursor.com'
  }
];
