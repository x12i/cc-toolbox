'use strict';

const { detectPlatform, describePlatform } = require('./detect');
const { runSteps } = require('./runner');
const { validate } = require('./validate');
const { connect, inferHostOs } = require('./connect');
const { heading, info, warn, log, dim, ask } = require('./utils');
const { parseArgs } = require('./args');
const { loadConfig, mergeSettings, resolveConnectTarget, offeredRemotePaths } = require('./config');
const { getSteps } = require('./steps');
const { printConnectionCard } = require('./card');
const { agentChoiceText, getAgent, isCodingAgent, listUseCases, agentFlagValue } = require('./agents');
const { printAgents } = require('./usecases');
const { shareHost } = require('./share');
const { CLI_NAME, PRODUCT_NAME } = require('./brand');
const { preferredCliName } = require('./policy');

const pkg = require('../package.json');

function cli() {
  return preferredCliName(CLI_NAME);
}

function printHelp() {
  const name = CLI_NAME;
  log(`${PRODUCT_NAME} (${pkg.name}) v${pkg.version}`);
  log('Pair an SSH host with clients, then connect to work on projects that stay on the host.\n');
  log('Purpose of connect: work on projects that stay on the host. Name ChatGPT, Claude, or another agent when that CLI is signed in there.\n');
  log('Usage:');
  log(`  ${name} host install [--agent ${agentChoiceText()}] [--config <file>] [--projects-dir <path>] [--os ubuntu|windows] [--ssh-interface <name>] [--ssh-local-address <address>] [--ssh-remote-address <address>] [--allow-any-ssh] [--allow-any-dev-ports] [--dry-run] [--yes]`);
  log(`  ${name} host validate [--agent ${agentChoiceText()}] [--config <file>] [--projects-dir <path>] [--os ubuntu|windows] [--allow-any-ssh]`);
  log(`  ${name} host share [--path <remote-path> ...] [--connect-host <host>] [--agent ${agentChoiceText()}] [--config <file>] [--projects-dir <path>] [--out <file>] [--ui]`);
  log(`  ${name} client install [--config <file>] [--os ubuntu|windows|mac] [--dry-run] [--yes]`);
  log(`  ${name} client validate [--os ubuntu|windows|mac]`);
  log(`  ${name} connect user@host [--config <file>] [--open-cursor] [--open-code] [--path <remote-path>] [--host-os ubuntu|windows] [--agent ${agentChoiceText()}]`);
  log(`  ${name} agents`);
  log(`  ${name} doctor [--config <file>] [--agent ${agentChoiceText()}] [--os ubuntu|windows|mac]`);
  log(`  ${name} --help | --version\n`);
  log('Use cases:');
  for (const agent of listUseCases()) {
    log(`  ${agent.id.padEnd(8)} ${agent.purpose}`);
  }
  log('  cursor   Connect with --open-cursor to edit a host project in Cursor.');
  log('  code     Connect with --open-code to edit a host project in VS Code.\n');
  log(`  Run ${name} agents for host and client commands for each use case.\n`);
  log('Notes:');
  log('  - Run this ON the machine you are setting up (host or client).');
  log('  - host and server are the same role. server remains as an alias.');
  log('  - Host install without --agent sets up a generic SSH host.');
  log('  - --agent names a built-in use case. A custom agent belongs in --config.');
  log('  - Pass --agent on connect when the host runs ChatGPT, Claude, or another named CLI.');
  log('  - --config loads a local JSON file. Flags override file values.');
  log('  - --projects-dir is optional. If omitted, no projects folder is created.');
  log('  - host share writes a client config with one or more remote project paths.');
  log('  - Repeat --path on host share to offer several remote project paths.');
  log('  - --connect-host is required when HostPair cannot prove a single SSH listener address.');
  log('  - Windows host install keeps an existing scoped SSH firewall rule scoped.');
  log('  - --allow-any-ssh and --allow-any-dev-ports open those ports to Any only when you ask.');
  log('  - --os is auto-detected if omitted; override only if detection is wrong.');
  log('  - --dry-run prints every command without making changes.');
  log('  - Windows steps that need elevation must be run from an Administrator PowerShell.');
  log('  - Ubuntu steps that need root will prompt for your sudo password.');
}

function resolvePlatform(explicitOs) {
  if (explicitOs) {
    const normalized = explicitOs.toLowerCase();
    if (['ubuntu', 'windows', 'mac'].includes(normalized)) return normalized;
    throw new Error(`Unknown --os value "${explicitOs}". Use ubuntu, windows, or mac.`);
  }
  const detected = detectPlatform();
  if (detected === 'linux-other') {
    warn('Detected a non-Ubuntu Linux distro. Steps assume apt/systemd and may need adjustment.');
    return 'ubuntu';
  }
  if (detected === 'unknown') {
    throw new Error('Could not detect your OS. Pass --os ubuntu|windows|mac explicitly.');
  }
  return detected;
}

function normalizeRole(command) {
  if (command === 'server' || command === 'host') return 'host';
  if (command === 'client') return 'client';
  return null;
}

function hostPurpose(settings) {
  const agentInfo = getAgent(settings.agent);
  if (isCodingAgent(settings.agent) && agentInfo) return agentInfo.hostPurpose;
  return getAgent('ssh').hostPurpose;
}

function validateHint(role, settings, args) {
  const agentId = agentFlagValue(settings.agent);
  const agentPart = agentId && agentId !== 'ssh' ? ` --agent ${agentId}` : '';
  const configPart = args.config ? ` --config ${args.config}` : '';
  const projectsPart = settings.projectsDir ? ` --projects-dir ${settings.projectsDir}` : '';
  return `  ${cli()} ${role} validate${agentPart}${configPart}${projectsPart}`;
}

function shareHint(settings, args) {
  const agentId = agentFlagValue(settings.agent);
  const agentPart = agentId && agentId !== 'ssh' ? ` --agent ${agentId}` : '';
  const configPart = args.config ? ` --config ${args.config}` : '';
  const pathPart = settings.projectsDir ? ` --path ${settings.projectsDir}` : ' --path <remote-path>';
  const connectPart = settings.connectHost ? ` --connect-host ${settings.connectHost}` : '';
  return `  ${cli()} host share${pathPart}${agentPart}${connectPart}${configPart}`;
}

async function chooseRemotePath(settings, args) {
  if (args.remotePath) return args.remotePath;
  const offered = offeredRemotePaths(settings);
  if (offered.length > 1) {
    heading('Remote project paths');
    offered.forEach((item, index) => {
      log(`  ${index + 1}. ${item}`);
    });
    if (!process.stdin.isTTY) {
      warn('This client file lists several remote project paths. Pass --path <remote-path> to choose one.');
      return { error: true };
    }
    const answer = await ask('Choose a remote project path by number: ');
    const index = Number(answer);
    if (!Number.isInteger(index) || index < 1 || index > offered.length) {
      warn('Choose one of the listed remote project paths.');
      return { error: true };
    }
    return offered[index - 1];
  }
  if (offered.length === 1) return offered[0];
  return settings.remotePath || settings.projectsDir || null;
}

async function run(argv) {
  const args = parseArgs(argv);
  const [command, sub] = args._;

  if (args.version) {
    log(pkg.version);
    return 0;
  }
  if (args.help || command === 'help' || !command) {
    printHelp();
    return 0;
  }

  const config = loadConfig(args.config);
  const settings = mergeSettings(config, args);
  const role = normalizeRole(command);

  if (role) {
    if (role === 'host' && sub === 'share') {
      await shareHost(settings, args);
      if (args.ui) {
        await new Promise(() => {});
      }
      return 0;
    }

    const platform = resolvePlatform(args.os);

    if (sub === 'install') {
      const steps = getSteps(role, platform, settings);
      if (!steps) {
        throw new Error(`No steps defined for role "${role}" on platform "${platform}".`);
      }
      heading(`${role.toUpperCase()} INSTALL — ${describePlatform(platform)}`);
      if (role === 'host') {
        log(`Purpose: ${hostPurpose(settings)}`);
      } else {
        log('Purpose: prepare this workstation to SSH into a host and work on projects that stay there.');
      }
      if (role === 'host' && !settings.projectsDir) {
        warn('No --projects-dir or config projectsDir was given. Skipping projects directory creation.');
      }
      const { aborted } = await runSteps(steps, {
        platform,
        dryRun: !!args.dryRun,
        yes: !!args.yes
      });
      if (!aborted && !args.dryRun) {
        info('\nRun validation now:');
        dim(validateHint(role, settings, args));
        if (role === 'host') {
          info('Then share the remote project paths:');
          dim(shareHint(settings, args));
        }
        printConnectionCard({
          role,
          agent: settings.agent,
          projectsDir: settings.projectsDir,
          settings
        });
      }
      return aborted ? 1 : 0;
    }

    if (sub === 'validate') {
      if (role === 'host') {
        log(`Purpose: ${hostPurpose(settings)}`);
      }
      const result = await validate({
        platform,
        role,
        agent: settings.agent,
        projectsDir: settings.projectsDir,
        dryRun: !!args.dryRun,
        allowAnySsh: !!settings.allowAnySsh
      });
      if (role === 'host' && !args.dryRun) {
        info('Share the remote project paths:');
        dim(shareHint(settings, args));
        info('Stay on this host. Client commands are listed below for the client workstation.');
        printConnectionCard({
          role,
          agent: settings.agent,
          projectsDir: settings.projectsDir,
          settings
        });
      }
      return result && result.failed ? 1 : 0;
    }

    warn(`Unknown subcommand "${sub || ''}" for "${command}". Use "install", "validate"${role === 'host' ? ', or "share"' : ''}.`);
    printHelp();
    return 1;
  }

  if (command === 'agents' || command === 'use-cases' || command === 'usecases') {
    printAgents();
    return 0;
  }

  if (command === 'connect') {
    const target = resolveConnectTarget(sub, settings);
    const chosen = await chooseRemotePath(settings, args);
    if (chosen && chosen.error) return 1;
    const result = connect(target, {
      openCursor: !!args.openCursor,
      openCode: !!args.openCode,
      remotePath: chosen,
      hostOs: inferHostOs(chosen, settings.hostOs),
      agent: settings.agent
    });
    return result && result.ok === false ? 1 : 0;
  }

  if (command === 'doctor') {
    const platform = resolvePlatform(args.os);
    heading(`DOCTOR — ${describePlatform(platform)}`);
    const hostResult = await validate({
      platform,
      role: 'host',
      agent: settings.agent,
      projectsDir: settings.projectsDir,
      dryRun: !!args.dryRun,
      allowAnySsh: !!settings.allowAnySsh
    });
    log('');
    const clientResult = await validate({ platform, role: 'client', dryRun: !!args.dryRun });
    return (hostResult && hostResult.failed) || (clientResult && clientResult.failed) ? 1 : 0;
  }

  warn(`Unknown command "${command}".`);
  printHelp();
  return 1;
}

module.exports = { run, printHelp, resolvePlatform, normalizeRole, chooseRemotePath };
