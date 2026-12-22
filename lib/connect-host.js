'use strict';

const os = require('os');
const { detectPlatform, getLocalIps } = require('./detect');
const { inspectSshScope } = require('./ssh-scope');

function unique(values) {
  return [...new Set((values || []).map((item) => String(item || '').trim()).filter(Boolean))];
}

function resolveConnectHost({
  explicit,
  acceptedAddresses,
  localIps,
  requireExplicitWhenAmbiguous = true
} = {}) {
  if (explicit) {
    return { connectHost: String(explicit).trim(), source: 'explicit' };
  }
  const accepted = unique(acceptedAddresses);
  if (accepted.length === 1) {
    return { connectHost: accepted[0], source: 'ssh-scope' };
  }
  const locals = unique((localIps || []).map((item) => item.address || item));
  if (accepted.length > 1 && requireExplicitWhenAmbiguous) {
    return {
      error: 'Several SSH listener addresses are available. Pass --connect-host with the address clients should use.',
      candidates: accepted
    };
  }
  if (locals.length === 1) {
    return { connectHost: locals[0], source: 'local-address' };
  }
  if (requireExplicitWhenAmbiguous) {
    return {
      error: 'Pass --connect-host with the address clients should use. HostPair does not default to the machine hostname.',
      candidates: accepted.length ? accepted : locals
    };
  }
  return { connectHost: '', source: 'unset', candidates: accepted.length ? accepted : locals };
}

function detectConnectHost(explicit) {
  const platform = detectPlatform();
  const scope = inspectSshScope(platform === 'mac' ? 'ubuntu' : platform);
  return {
    ...resolveConnectHost({
      explicit,
      acceptedAddresses: scope.acceptedAddresses,
      localIps: getLocalIps()
    }),
    scope
  };
}

function isLocalTargetHost(host) {
  const value = String(host || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!value) return false;
  if (['localhost', '127.0.0.1', '::1', os.hostname().toLowerCase()].includes(value)) return true;
  return getLocalIps().some((item) => item.address.toLowerCase() === value);
}

function targetHost(target) {
  const text = String(target || '');
  const at = text.lastIndexOf('@');
  return at >= 0 ? text.slice(at + 1) : text;
}

module.exports = {
  resolveConnectHost,
  detectConnectHost,
  isLocalTargetHost,
  targetHost
};
