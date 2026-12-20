'use strict';

const hostUbuntuSteps = require('./hostUbuntu');
const hostWindowsSteps = require('./hostWindows');
const clientUbuntu = require('./clientUbuntu');
const clientWindows = require('./clientWindows');
const clientMac = require('./clientMac');

function getSteps(role, platform, ctx = {}) {
  const normalizedRole = role === 'server' ? 'host' : role;
  if (normalizedRole === 'host') {
    if (platform === 'windows') return hostWindowsSteps(ctx);
    if (platform === 'ubuntu') return hostUbuntuSteps(ctx);
    return null;
  }
  if (normalizedRole === 'client') {
    if (platform === 'windows') return clientWindows;
    if (platform === 'ubuntu') return clientUbuntu;
    if (platform === 'mac') return clientMac;
  }
  return null;
}

module.exports = { getSteps };
