'use strict';

const { detectPlatform, describePlatform } = require('./detect');
const { runSteps } = require('./runner');
const { validate } = require('./validate');
const { connect } = require('./connect');
const { heading, info, warn, log, dim } = require('./utils');
const { parseArgs } = require('./args');
const { loadConfig, mergeSettings, resolveConnectTarget } = require('./config');
const { getSteps } = require('./steps');
const { printConnectionCard } = require('./card');
const { agentChoiceText, getAgent, isCodingAgent, listUseCases, agentFlagValue } = require('./agents');
const { printAgents } = require('./usecases');
const { CLI_NAME, PRODUCT_NAME } = require('./brand');

const pkg = require('../package.json');

function printHelp() {
  log(`${PRODUCT_NAME} (${pkg.name}) v${pkg.version}`);
  log('Pair an SSH host with clients, then connect to work on projects that stay on the host.\n');
  log('Purpose of connect: work on projects that stay on the host. Name ChatGPT, Claude, or another agent when that CLI is signed in there.\n');
  log('Usage:');
  log(`  ${CLI_NAME} host install [--agent ${agentChoiceText()}] [--config <file>] [--projects-dir <path>] [--os ubuntu|windows] [--dry-run] [--yes]`);
  log(`  ${CLI_NAME} host validate [--agent ${agentChoiceText()}] [--config <file>] [--projects-dir <path>] [--os ubuntu|windows]`);
  log(`  ${CLI_NAME} client install [--config <file>] [--os ubuntu|windows|mac] [--dry-run] [--yes]`);
  log(`  ${CLI_NAME} client validate [--os ubuntu|windows|mac]`);
  log(`  ${CLI_NAME} connect user@host [--config <file>] [--open-cursor] [--path <remote-path>] [--agent ${agentChoiceText()}]`);
  log(`  ${CLI_NAME} agents`);
  log(`  ${CLI_NAME} doctor [--config <file>] [--agent ${agentChoiceText()}] [--os ubuntu|windows|mac]`);
  log(`  ${CLI_NAME} --help | --version\n`);
  log('Use cases:');
  for (const agent of listUseCases()) {
    log(`  ${agent.id.padEnd(8)} ${agent.purpose}`);
  }
  log('  cursor   Connect with --open-cursor to edit a host project in Cursor.\n');
  log(`  Run ${CLI_NAME} agents for host and client commands for each use case.\n`);
  log('Notes:');
  log('  - Run this ON the machine you are setting up (host or client).');
  log('  - host and server are the same role. server remains as an alias.');
  log('  - Host install without --agent sets up a generic SSH host.');
  log('  - --agent names a built-in use case. A custom agent belongs in --config.');
  log('  - Pass --agent on connect when the host runs ChatGPT, Claude, or another named CLI.');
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
  return `  ${CLI_NAME} ${role} validate${agentPart}${configPart}${projectsPart}`;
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

  if (command === 'agents' || command === 'use-cases' || command === 'usecases') {
    printAgents();
    return 0;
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
