#!/bin/bash
# Install @x12i/hostpair from the public download.
# This script does not read publish credentials. It only downloads public files.
set -euo pipefail

ORIGIN=https://download.x12i.com
PREFIX_PATH=hostpair

say() { printf '%s\n' "$1"; }
die() { printf '%s\n' "$1" >&2; exit 1; }

need() {
  command -v "$1" >/dev/null 2>&1 || die "Install $1 and run the installer again."
}

need curl
need npm
need node

version="${HOSTPAIR_VERSION:-${CCTOOLBOX_VERSION:-}}"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --version)
      [[ $# -ge 2 ]] || die 'Missing value for --version.'
      version=$2
      shift 2
      ;;
    *) die "Unknown argument: $1" ;;
  esac
done

if [[ -z "$version" ]]; then
  latest=$(curl -fsSL "${ORIGIN}/${PREFIX_PATH}/latest.json")
  version=$(printf '%s\n' "$latest" | awk -F'"' '/"version"/ { print $4; exit }')
fi
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || die 'The download manifest version is not a release number.'

manifest=$(curl -fsSL "${ORIGIN}/${PREFIX_PATH}/${version}/manifest.json")
file=$(printf '%s\n' "$manifest" | awk -F'"' '/"tarball"/ { print $4; exit }')
sum=$(printf '%s\n' "$manifest" | awk -F'"' '/"sha256"/ { print $4; exit }')
[[ -n "$file" ]] || die 'The download manifest has no tarball name.'
[[ "$sum" =~ ^[a-f0-9]{64}$ ]] || die 'The download manifest has no tarball checksum.'

work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
curl -fsSL "${ORIGIN}/${PREFIX_PATH}/${version}/${file}" -o "${work}/${file}"

if command -v sha256sum >/dev/null 2>&1; then
  got=$(sha256sum "${work}/${file}" | awk '{ print $1 }')
elif command -v shasum >/dev/null 2>&1; then
  got=$(shasum -a 256 "${work}/${file}" | awk '{ print $1 }')
else
  die 'Install sha256sum or shasum and run the installer again.'
fi
[[ "$got" == "$sum" ]] || die "Checksum mismatch for ${file}."

npm install -g "${work}/${file}"
hash -r 2>/dev/null || true

installed=$(hostpair --version | awk 'NR==1 { print; exit }')
installed=$(printf '%s' "$installed" | tr -d '[:space:]')
[[ "$installed" == "$version" ]] || die "Installed hostpair ${installed}, expected ${version}."

say "hostpair ${version} installed"
say "Host:   hostpair host install [--agent ssh|chatgpt|claude] --projects-dir <projects-dir>"
say "Client: hostpair client install"
say "Guides: ${ORIGIN}/${PREFIX_PATH}/index.html"
