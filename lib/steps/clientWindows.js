'use strict';

module.exports = [
  {
    name: 'Install OpenSSH Client capability (usually already present)',
    cmd: "if ((Get-WindowsCapability -Online -Name 'OpenSSH.Client~~~~0.0.1.0' -ErrorAction SilentlyContinue).State -eq 'Installed' -or (Get-Command ssh -ErrorAction SilentlyContinue)) { Write-Host 'OpenSSH Client is already installed' } else { Add-WindowsCapability -Online -Name 'OpenSSH.Client~~~~0.0.1.0' }",
    optional: true
  },
  {
    name: 'Install Cursor IDE',
    cmd: '$cursorCmd = Get-Command cursor -ErrorAction SilentlyContinue; if ($cursorCmd -or (Test-Path "$env:LOCALAPPDATA\\Programs\\cursor\\Cursor.exe") -or (Test-Path "$env:LOCALAPPDATA\\cursor\\Cursor.exe")) { Write-Host "Cursor is already installed" } else { winget install -e --id Anysphere.Cursor --accept-source-agreements --accept-package-agreements }',
    optional: true,
    note: 'If winget cannot find this package ID, install manually from https://cursor.com'
  }
];
