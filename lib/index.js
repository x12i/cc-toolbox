'use strict';

const { detectPlatform, describePlatform, getLocalIp, getLocalIps } = require('./detect');
const { runSteps } = require('./runner');
const { validate, getChecks } = require('./validate');
const { connect } = require('./connect');
const { parseArgs } = require('./args');
const { loadConfig, mergeSettings, resolveConnectTarget, offeredRemotePaths } = require('./config');
const { shareHost, buildClientConfig, writeClientConfig } = require('./share');
const { getSteps } = require('./steps');
const { AGENTS, getAgent, normalizeAgent, listAgents, listUseCases, parseAgent } = require('./agents');
const { describeConnect, printAgents } = require('./usecases');
const { run } = require('./cli');
const brand = require('./brand');
const utils = require('./utils');

module.exports = {
  detectPlatform,
  describePlatform,
  getLocalIp,
  getLocalIps,
  runSteps,
  validate,
  getChecks,
  connect,
  parseArgs,
  loadConfig,
  mergeSettings,
  resolveConnectTarget,
  offeredRemotePaths,
  shareHost,
  buildClientConfig,
  writeClientConfig,
  getSteps,
  AGENTS,
  getAgent,
  normalizeAgent,
  parseAgent,
  listAgents,
  listUseCases,
  describeConnect,
  printAgents,
  run,
  brand,
  utils
};
