'use strict';

const { detectPlatform, describePlatform } = require('./detect');
const { runSteps } = require('./runner');
const { validate } = require('./validate');
const { connect } = require('./connect');
const { heading, info, warn, fail, log, dim } = require('./utils');
const { parseArgs } = require('./args');
const { loadConfig, mergeSettings, resolveConnectTarget } = require('./config');
const { getSteps } = require('./steps');
const { printConnectionCard } = require('./card');
const { agentIds } = require('./agents');

const pkg = require('../package.json');

function printHelp() {
  log(`${pkg.name} v${pkg.version}`);
  log('Install and validate an SSH host or client for remote coding agents.\n');
  log('Usage:');
  log('  cctoolbox host install --agent chatgpt|claude [--config <file>] [--projects-dir <path>] [--os ubuntu|windows] [--dry-run] [--yes]');
  log('  cctoolbox host validate --agent chatgpt|claude [--config <file>] [--projects-dir <path>] [--os ubuntu|windows]');
  log('  cctoolbox client install [--config <file>] [--os ubuntu|windows|mac] [--dry-run] [--yes]');
  log('  cctoolbox client validate [--os ubuntu|windows|mac]');
  log('  cctoolbox connect user@host [--config <file>] [--open-cursor] [--path <remote-path>] [--agent chatgpt|claude]');
  log('  cctoolbox doctor [--config <file>] [--agent chatgpt|claude] [--os ubuntu|windows|mac]');
  log('  cctoolbox --help | --version\n');
  log('Notes:');
  log('  - Run this ON the machine you are setting up (host or client).');
  log('  - host and server are the same role. server remains as an alias.');
  log('  - --agent is required for host install unless --config supplies agent.');
  log('  - --config loads a local JSON file. Flags override file values.');
  log('  - --projects-dir is optional. If omitted, no projects folder is created.');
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

function requireHostAgent(settings) {
  if (settings.agent) return settings.agent;
  throw new Error(`Host setup requires --agent ${agentIds().join('|')} or a config file with agent.`);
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
    const platform = resolvePlatform(args.os);
    if (role === 'host' && (sub === 'install' || sub === 'validate')) {
      requireHostAgent(settings);
    }

    if (sub === 'install') {
      const steps = getSteps(role, platform, settings);
      if (!steps) {
        throw new Error(`No steps defined for role "${role}" on platform "${platform}".`);
      }
      heading(`${role.toUpperCase()} INSTALL — ${describePlatform(platform)}`);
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
        dim(`  cctoolbox ${role} validate${settings.agent ? ` --agent ${settings.agent}` : ''}${args.config ? ` --config ${args.config}` : ''}${settings.projectsDir ? ` --projects-dir ${settings.projectsDir}` : ''}`);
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
      await validate({
        platform,
        role,
        agent: settings.agent,
        projectsDir: settings.projectsDir,
        dryRun: !!args.dryRun
      });
      if (role === 'host' && !args.dryRun) {
        printConnectionCard({
          role,
          agent: settings.agent,
          projectsDir: settings.projectsDir,
          settings
        });
      }
      return 0;
    }

    warn(`Unknown subcommand "${sub || ''}" for "${command}". Use "install" or "validate".`);
    printHelp();
    return 1;
  }

  if (command === 'connect') {
    const target = resolveConnectTarget(sub, settings);
    const result = connect(target, {
      openCursor: !!args.openCursor,
      remotePath: settings.remotePath || settings.projectsDir,
      agent: settings.agent
    });
    return result && result.ok === false ? 1 : 0;
  }

  if (command === 'doctor') {
    const platform = resolvePlatform(args.os);
    heading(`DOCTOR — ${describePlatform(platform)}`);
    await validate({
      platform,
      role: 'host',
      agent: settings.agent,
      projectsDir: settings.projectsDir,
      dryRun: !!args.dryRun
    });
    log('');
    await validate({ platform, role: 'client', dryRun: !!args.dryRun });
    return 0;
  }

  warn(`Unknown command "${command}".`);
  printHelp();
  return 1;
}

module.exports = { run, printHelp, resolvePlatform, normalizeRole };
