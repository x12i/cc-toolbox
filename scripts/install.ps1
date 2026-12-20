# Install @x12i/hostpair from the public download.
# This script does not read publish credentials. It only downloads public files.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Origin = 'https://download.x12i.com'

function Die([string]$Message) {
  throw $Message
}

if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Die 'Install Node.js and npm, then run this installer again.'
}

$version = $env:HOSTPAIR_VERSION
if (-not $version) { $version = $env:CCTOOLBOX_VERSION }
if ($args.Count -ge 2 -and $args[0] -eq '--version') { $version = $args[1] }

if (-not $version) {
  $latest = Invoke-RestMethod -Uri "$Origin/hostpair/latest.json"
  $version = [string]$latest.version
}
if ($version -notmatch '^[0-9]+\.[0-9]+\.[0-9]+$') {
  Die 'The download manifest version is not a release number.'
}

$manifest = Invoke-RestMethod -Uri "$Origin/hostpair/$version/manifest.json"
$file = [string]$manifest.tarball
$sum = [string]$manifest.sha256
if (-not $file) { Die 'The download manifest has no tarball name.' }
if ($sum -notmatch '^[a-f0-9]{64}$') { Die 'The download manifest has no tarball checksum.' }

$work = Join-Path ([System.IO.Path]::GetTempPath()) ("hostpair-install-" + [guid]::NewGuid().ToString('n'))
New-Item -ItemType Directory -Force -Path $work | Out-Null
try {
  $archive = Join-Path $work $file
  Invoke-WebRequest -UseBasicParsing -Uri "$Origin/hostpair/$version/$file" -OutFile $archive
  $hash = (Get-FileHash -Algorithm SHA256 -Path $archive).Hash.ToLowerInvariant()
  if ($hash -ne $sum) { Die "Checksum mismatch for $file." }
  npm install -g $archive
} finally {
  Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
}

$installed = (& hostpair --version | Select-Object -First 1)
if ("$installed".Trim() -ne $version) { Die "Installed hostpair $installed, expected $version." }
Write-Output "hostpair $version installed"
Write-Output 'Host:   hostpair host install [--agent ssh|chatgpt|claude] --projects-dir <projects-dir>'
Write-Output 'Client: hostpair client install'
Write-Output "Guides: $Origin/hostpair/index.html"
