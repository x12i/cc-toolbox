'use strict';

const { spawnSync } = require('child_process');
const { detectPlatform } = require('./detect');
const { getAugmentedEnv } = require('./utils');

const BLOCKING_POLICIES = new Set(['Restricted', 'AllSigned']);

function powershellLiteral(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function defaultPowershellProbeHelpers() {
  return [
    'function Get-HostPairEffectiveUserPolicy {',
    "  $effective = 'Restricted'",
    "  foreach ($scope in @('MachinePolicy', 'UserPolicy', 'CurrentUser', 'LocalMachine')) {",
    '    $value = [string](Get-ExecutionPolicy -Scope $scope)',
    "    if ($value -and $value -ne 'Undefined') { $effective = $value; break }",
    '  }',
    '  return $effective',
    '}',
    'function Test-DefaultPowershellCanRunLocalScripts {',
    '  $effective = Get-HostPairEffectiveUserPolicy',
    "  $probeFile = Join-Path $env:TEMP ('hostpair-ep-' + [guid]::NewGuid().ToString('n') + '.ps1')",
    "  Set-Content -LiteralPath $probeFile -Value 'exit 0' -Encoding ASCII",
    '  $inheritedPolicy = $env:PSExecutionPolicyPreference',
    '  Remove-Item Env:PSExecutionPolicyPreference -ErrorAction SilentlyContinue',
    '  try {',
    "    $proc = Start-Process -FilePath powershell.exe -ArgumentList @('-NoProfile', '-ExecutionPolicy', $effective, '-File', $probeFile) -Wait -PassThru -WindowStyle Hidden",
    '    return ($proc.ExitCode -eq 0)',
    '  } finally {',
    '    Remove-Item -LiteralPath $probeFile -Force -ErrorAction SilentlyContinue',
    '    if ($null -ne $inheritedPolicy -and $inheritedPolicy -ne "") {',
    '      $env:PSExecutionPolicyPreference = $inheritedPolicy',
    '    }',
    '  }',
    '}'
  ];
}

function defaultPowershellScriptsProbeCommand() {
  return [
    ...defaultPowershellProbeHelpers(),
    'if (Test-DefaultPowershellCanRunLocalScripts) { exit 0 } else { exit 1 }'
  ].join('\n');
}

function installPolicyCommand() {
  return [
    ...defaultPowershellProbeHelpers(),
    '$machinePolicy = [string](Get-ExecutionPolicy -Scope MachinePolicy)',
    '$userPolicy = [string](Get-ExecutionPolicy -Scope UserPolicy)',
    "$locked = @('Restricted', 'AllSigned')",
    'if ($locked -contains $machinePolicy -or $locked -contains $userPolicy) {',
    "  Write-Host 'Execution policy is locked by Group Policy. Default PowerShell may still block npm .ps1 shims.'",
    '  exit 0',
    '}',
    'if (Test-DefaultPowershellCanRunLocalScripts) {',
    "  Write-Host 'Default PowerShell can run local scripts'",
    '  exit 0',
    '}',
    'Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force',
    'if (-not (Test-DefaultPowershellCanRunLocalScripts)) {',
    "  Write-Host 'CurrentUser RemoteSigned did not unblock local scripts'",
    '  exit 1',
    '}',
    "Write-Host 'Set CurrentUser execution policy to RemoteSigned'"
  ].join('\n');
}

function runDefaultPowershell(command) {
  const res = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-Command', command],
    {
      encoding: 'utf8',
      env: getAugmentedEnv(),
      windowsHide: true
    }
  );
  return {
    ok: res.status === 0,
    code: res.status,
    stdout: res.stdout || '',
    stderr: res.stderr || ''
  };
}

function readPolicyScopes() {
  if (detectPlatform() !== 'windows') return null;
  const res = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command',
      '(Get-ExecutionPolicy -List | ForEach-Object { $_.Scope.ToString() + "=" + $_.ExecutionPolicy.ToString() }) -join ";"'],
    { encoding: 'utf8', env: getAugmentedEnv(), windowsHide: true }
  );
  if (res.status !== 0) return null;
  const scopes = {};
  for (const part of String(res.stdout || '').trim().split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0) scopes[part.slice(0, eq)] = part.slice(eq + 1);
  }
  return scopes;
}

function effectiveUserPolicy(scopes = readPolicyScopes()) {
  if (!scopes) return null;
  for (const key of ['MachinePolicy', 'UserPolicy', 'CurrentUser', 'LocalMachine']) {
    const value = scopes[key];
    if (value && value !== 'Undefined') return value;
  }
  return 'Restricted';
}

function policyLockedByGroupPolicy(scopes = readPolicyScopes()) {
  if (!scopes) return false;
  return BLOCKING_POLICIES.has(scopes.MachinePolicy) || BLOCKING_POLICIES.has(scopes.UserPolicy);
}

function commandStartsInDefaultPowershell(command) {
  if (detectPlatform() !== 'windows') return true;
  const name = String(command || '').trim();
  if (!name) return false;
  const policy = effectiveUserPolicy() || 'Restricted';
  const literal = powershellLiteral(name);
  const res = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', policy, '-Command',
      `$ErrorActionPreference = 'Stop'; try { $cmd = Get-Command ${literal} -ErrorAction Stop; & $cmd --version | Out-Null; if (-not $?) { exit 1 }; exit 0 } catch { exit 1 }`],
    {
      encoding: 'utf8',
      env: getAugmentedEnv(),
      windowsHide: true
    }
  );
  return res.status === 0;
}

function npmShimsBlocked(commands = ['hostpair']) {
  if (detectPlatform() !== 'windows') return false;
  return commands.some((command) => !commandStartsInDefaultPowershell(command));
}

function preferredCliName(cliName = 'hostpair') {
  if (detectPlatform() !== 'windows') return cliName;
  if (commandStartsInDefaultPowershell(cliName)) return cliName;
  return `${cliName}.cmd`;
}

function preferredAgentCommand(command) {
  if (!command) return command;
  if (detectPlatform() !== 'windows') return command;
  if (commandStartsInDefaultPowershell(command)) return command;
  return `${command}.cmd`;
}

function defaultPowershellCheckCommands(agentCommand) {
  const commands = ['hostpair'];
  if (agentCommand) commands.push(agentCommand);
  return commands;
}

module.exports = {
  BLOCKING_POLICIES,
  defaultPowershellScriptsProbeCommand,
  installPolicyCommand,
  readPolicyScopes,
  effectiveUserPolicy,
  policyLockedByGroupPolicy,
  commandStartsInDefaultPowershell,
  npmShimsBlocked,
  preferredCliName,
  preferredAgentCommand,
  defaultPowershellCheckCommands,
  runDefaultPowershell
};
