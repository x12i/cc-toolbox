'use strict';

const { getAgent, isCodingAgent } = require('../agents');
const { psQuote } = require('../quote');
const { installPolicyCommand } = require('../policy');
const { sshFirewallInstallCommand, devPortsInstallCommand } = require('../ssh-scope');

function hostWindowsSteps(ctx = {}) {
  const agent = getAgent(ctx.agent);
  const codingAgent = isCodingAgent(ctx.agent) ? agent : null;

  const steps = [
    {
      name: 'Install OpenSSH Server capability',
      cmd: "if ((Get-WindowsCapability -Online -Name 'OpenSSH.Server~~~~0.0.1.0' -ErrorAction SilentlyContinue).State -eq 'Installed' -or (Get-Service sshd -ErrorAction SilentlyContinue)) { Write-Host 'OpenSSH Server capability is already installed' } else { Add-WindowsCapability -Online -Name 'OpenSSH.Server~~~~0.0.1.0' }",
      note: 'Requires Administrator PowerShell. If not elevated, run terminal as Administrator.'
    },
    {
      name: 'Start and enable SSH service',
      cmd: "if ((Get-Service sshd -ErrorAction SilentlyContinue).Status -ne 'Running') { Start-Service sshd -ErrorAction SilentlyContinue }; Set-Service -Name sshd -StartupType 'Automatic' -ErrorAction SilentlyContinue"
    },
    {
      name: 'Set PowerShell as default SSH shell',
      cmd: 'if (-not (Test-Path "HKLM:\\SOFTWARE\\OpenSSH")) { New-Item -Path "HKLM:\\SOFTWARE\\OpenSSH" -Force | Out-Null }; New-ItemProperty -Path "HKLM:\\SOFTWARE\\OpenSSH" -Name DefaultShell -Value "$env:WINDIR\\System32\\WindowsPowerShell\\v1.0\\powershell.exe" -PropertyType String -Force | Out-Null'
    },
    {
      name: 'Allow npm commands in default PowerShell',
      cmd: installPolicyCommand(),
      note: 'Sets CurrentUser execution policy to RemoteSigned when default PowerShell blocks local scripts. Group Policy locks are left unchanged.'
    },
    {
      name: 'Open firewall for SSH (port 22)',
      cmd: sshFirewallInstallCommand(ctx),
      note: 'Existing SSH rules keep their interface and address scope. A missing rule is created only with an explicit scope or --allow-any-ssh.'
    },
    {
      name: 'Open firewall for remote dev ports (3000-3999)',
      cmd: devPortsInstallCommand(ctx),
      note: 'Existing development-port rules are left unchanged. A missing rule is not opened to Any unless --allow-any-dev-ports is passed.'
    },
    {
      name: 'Install Node.js',
      cmd: "if (Get-Command node -ErrorAction SilentlyContinue) { Write-Host 'Node.js is already installed' } else { winget install -e --id OpenJS.NodeJS --accept-source-agreements --accept-package-agreements }"
    },
    {
      name: 'Install Git',
      cmd: "if (Get-Command git -ErrorAction SilentlyContinue) { Write-Host 'Git is already installed' } else { winget install -e --id Git.Git --accept-source-agreements --accept-package-agreements }"
    },
    {
      name: 'Install Cursor IDE',
      cmd: '$cursorCmd = Get-Command cursor -ErrorAction SilentlyContinue; if ($cursorCmd -or (Test-Path "$env:LOCALAPPDATA\\Programs\\cursor\\Cursor.exe") -or (Test-Path "$env:LOCALAPPDATA\\cursor\\Cursor.exe")) { Write-Host "Cursor is already installed" } else { winget install -e --id Anysphere.Cursor --accept-source-agreements --accept-package-agreements }',
      optional: true,
      note: 'If winget cannot find this package ID, install manually from https://cursor.com'
    }
  ];

  if (codingAgent && codingAgent.npmPackage) {
    steps.push({
      name: `Install ${codingAgent.label} and configure PATH`,
      cmd: [
        `npm install -g ${codingAgent.npmPackage}`,
        '$npmPrefix = (npm config get prefix).Trim()',
        'if ($npmPrefix) { $uPath = [Environment]::GetEnvironmentVariable("Path", "User"); if ($uPath -notlike "*$npmPrefix*") { [Environment]::SetEnvironmentVariable("Path", "$uPath;$npmPrefix", "User") } }',
        ...(codingAgent.windowsPathDirs || []).map((dir, index) => {
          const varName = `$agentBin${index}`;
          return `${varName} = "${dir}"; if (Test-Path ${varName}) { $uPathAgent = [Environment]::GetEnvironmentVariable("Path", "User"); if ($uPathAgent -notlike "*${varName}*") { [Environment]::SetEnvironmentVariable("Path", "$uPathAgent;${varName}", "User") } }`;
        }),
        '$cursorBin = "$env:LOCALAPPDATA\\Programs\\cursor\\resources\\app\\bin"',
        'if (Test-Path $cursorBin) { $uPath2 = [Environment]::GetEnvironmentVariable("Path", "User"); if ($uPath2 -notlike "*$cursorBin*") { [Environment]::SetEnvironmentVariable("Path", "$uPath2;$cursorBin", "User") } }'
      ].join('; ')
    });
  } else if (codingAgent) {
    steps.push({
      name: `Install ${codingAgent.label}`,
      cmd: `Write-Host "Install ${codingAgent.command} on this host, then re-run validate."`,
      optional: true,
      note: `HostPair cannot auto-install ${codingAgent.label}. Install ${codingAgent.command} on this host.`
    });
  }

  if (ctx.projectsDir) {
    const quoted = psQuote(ctx.projectsDir);
    steps.push({
      name: 'Create projects directory',
      cmd: `if (-not (Test-Path ${quoted})) { New-Item -ItemType Directory -Force -Path ${quoted} | Out-Null }`
    });
  }

  return steps;
}

module.exports = hostWindowsSteps;
