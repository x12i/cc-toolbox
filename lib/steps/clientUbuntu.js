'use strict';

module.exports = [
  {
    name: 'Update package lists',
    cmd: 'sudo apt-get update -y'
  },
  {
    name: 'Install SSH client',
    cmd: 'sudo apt-get install -y openssh-client'
  },
  {
    name: 'Install Cursor IDE (snap, classic confinement)',
    cmd: 'if command -v snap >/dev/null 2>&1; then sudo snap install cursor --classic; else echo "snap not found, skipping"; exit 1; fi',
    optional: true,
    note: 'If snap is unavailable, download Cursor manually from https://cursor.com'
  }
];
