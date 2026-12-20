'use strict';

const { heading, info, success, warn, fail, dim, runFor, confirm } = require('./utils');

/**
 * Execute a list of steps.
 * @param {Array} steps - [{ name, cmd, optional, note }]
 * @param {Object} opts - { platform, dryRun, yes }
 */
async function runSteps(steps, opts) {
  const { platform, dryRun = false, yes = false } = opts;

  info(`Platform: ${platform}${dryRun ? '  (dry run — no changes will be made)' : ''}`);

  if (!dryRun && !yes) {
    const proceed = await confirm(`\nThis will run ${steps.length} setup step(s) on this machine. Continue?`);
    if (!proceed) {
      warn('Aborted by user. No changes made.');
      return { aborted: true, results: [] };
    }
  }

  const results = [];

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    heading(`[${i + 1}/${steps.length}] ${step.name}`);
    const res = runFor(platform, step.cmd, { dryRun });
    results.push({ step: step.name, ...res });

    if (res.ok) {
      if (!dryRun) success('Done');
    } else if (step.optional) {
      warn(`Skipped/failed (optional step): ${step.name}`);
      if (step.note) dim(`  Note: ${step.note}`);
    } else {
      fail(`Step failed: ${step.name}`);
      if (step.note) dim(`  Note: ${step.note}`);
      if (!yes && !dryRun) {
        const cont = await confirm('Continue with remaining steps anyway?');
        if (!cont) {
          warn('Stopping. Fix the issue above and re-run cctoolbox.');
          return { aborted: true, results };
        }
      }
    }
  }

  return { aborted: false, results };
}

module.exports = { runSteps };
