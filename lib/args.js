'use strict';

function takeValue(argv, index, flag) {
  const current = argv[index];
  if (current.startsWith(`${flag}=`)) return { value: current.slice(flag.length + 1), next: index };
  const value = argv[index + 1];
  if (value == null || value.startsWith('-')) {
    throw new Error(`Missing value for ${flag}.`);
  }
  return { value, next: index + 1 };
}

function parseArgs(argv) {
  const args = { _: [], remotePaths: [], sshRemoteAddresses: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') args.dryRun = true;
    else if (a === '--yes' || a === '-y') args.yes = true;
    else if (a === '--open-cursor') args.openCursor = true;
    else if (a === '--open-code') args.openCode = true;
    else if (a === '--ui') args.ui = true;
    else if (a === '--allow-any-ssh') args.allowAnySsh = true;
    else if (a === '--allow-any-dev-ports') args.allowAnyDevPorts = true;
    else if (a === '--help' || a === '-h') args.help = true;
    else if (a === '--version' || a === '-v') args.version = true;
    else if (a === '--path' || a.startsWith('--path=')) {
      const taken = takeValue(argv, i, '--path');
      args.remotePaths.push(taken.value);
      args.remotePath = taken.value;
      i = taken.next;
    } else if (a === '--os' || a.startsWith('--os=')) {
      const taken = takeValue(argv, i, '--os');
      args.os = taken.value;
      i = taken.next;
    } else if (a === '--agent' || a.startsWith('--agent=')) {
      const taken = takeValue(argv, i, '--agent');
      args.agent = taken.value;
      i = taken.next;
    } else if (a === '--config' || a.startsWith('--config=')) {
      const taken = takeValue(argv, i, '--config');
      args.config = taken.value;
      i = taken.next;
    } else if (a === '--projects-dir' || a.startsWith('--projects-dir=')) {
      const taken = takeValue(argv, i, '--projects-dir');
      args.projectsDir = taken.value;
      i = taken.next;
    } else if (a === '--connect-host' || a.startsWith('--connect-host=')) {
      const taken = takeValue(argv, i, '--connect-host');
      args.connectHost = taken.value;
      i = taken.next;
    } else if (a === '--host-os' || a.startsWith('--host-os=')) {
      const taken = takeValue(argv, i, '--host-os');
      args.hostOs = taken.value;
      i = taken.next;
    } else if (a === '--ssh-interface' || a.startsWith('--ssh-interface=')) {
      const taken = takeValue(argv, i, '--ssh-interface');
      args.sshInterface = taken.value;
      i = taken.next;
    } else if (a === '--ssh-local-address' || a.startsWith('--ssh-local-address=')) {
      const taken = takeValue(argv, i, '--ssh-local-address');
      args.sshLocalAddress = taken.value;
      i = taken.next;
    } else if (a === '--ssh-remote-address' || a.startsWith('--ssh-remote-address=')) {
      const taken = takeValue(argv, i, '--ssh-remote-address');
      args.sshRemoteAddresses.push(taken.value);
      args.sshRemoteAddress = taken.value;
      i = taken.next;
    } else if (a === '--out' || a.startsWith('--out=')) {
      const taken = takeValue(argv, i, '--out');
      args.out = taken.value;
      i = taken.next;
    } else if (a.startsWith('-')) {
      throw new Error(`Unknown flag "${a}".`);
    } else {
      args._.push(a);
    }
  }
  return args;
}

module.exports = { parseArgs };
