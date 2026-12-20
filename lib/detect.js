'use strict';

const fs = require('fs');
const os = require('os');

/**
 * Returns one of: 'ubuntu', 'windows', 'mac', 'linux-other'
 */
function detectPlatform() {
  if (process.platform === 'win32') return 'windows';
  if (process.platform === 'darwin') return 'mac';
  if (process.platform === 'linux') {
    try {
      const release = fs.readFileSync('/etc/os-release', 'utf8');
      if (/ID=ubuntu/i.test(release) || /ID_LIKE=.*debian/i.test(release)) {
        return 'ubuntu';
      }
    } catch (e) {
      // /etc/os-release not present, fall through
    }
    return 'linux-other';
  }
  return 'unknown';
}

function describePlatform(p) {
  switch (p) {
    case 'ubuntu':
      return 'Ubuntu / Debian Linux';
    case 'windows':
      return 'Windows';
    case 'mac':
      return 'macOS';
    case 'linux-other':
      return 'Linux (non-Debian — best effort, may need manual steps)';
    default:
      return 'Unknown platform';
  }
}

function getLocalIps() {
  const ips = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      const isIpv4 = net.family === 'IPv4' || net.family === 4;
      if (isIpv4 && !net.internal) {
        ips.push({ interface: name, address: net.address });
      }
    }
  }
  return ips;
}

function getLocalIp() {
  const list = getLocalIps();
  if (list.length === 0) return null;
  // Prefer non-virtual/non-docker/non-wsl interfaces if available
  const preferred = list.find((item) => !/vEthernet|Loopback|docker|wsl|tailscale|wireguard/i.test(item.interface));
  return (preferred || list[0]).address;
}

module.exports = { detectPlatform, describePlatform, getLocalIp, getLocalIps };
