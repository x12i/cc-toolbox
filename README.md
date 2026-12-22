# HostPair

`@x12i/hostpair` pairs an **SSH host** with **clients**. The host holds the projects. Clients connect to work on those projects. A coding agent signed in on the host is optional.

HostPair was previously published as `cc-toolbox`. The `cctoolbox` command remains as an alias.

Host setup and client setup are separate jobs, often done by different people. Use the host guide on the host. Use the client guide on the client.

**Why connect:** work on projects that stay on the host.

Use cases:

- no `--agent`, or `--agent ssh` — generic SSH host
- `--agent chatgpt` — ChatGPT via Codex CLI
- `--agent claude` — Claude Code
- `--open-cursor` — edit a host project in Cursor over SSH
- `--open-code` — edit a host project in VS Code over SSH

Another CLI can live on the same host. Install it there, or name it in a local case file. See [Use another agent](https://download.x12i.com/hostpair/another-agent.html).

Machine-specific values such as usernames, hostnames, addresses, and project paths are **not** baked into this package. Pass them at runtime, or load a local JSON file with `--config`.

Public instructions: [download.x12i.com/hostpair](https://download.x12i.com/hostpair/index.html)

---

## Install

Requires Node.js + npm.

**Windows**

```powershell
irm https://download.x12i.com/hostpair/install.ps1 | iex
```

**macOS / Linux**

```bash
curl -fsSL https://download.x12i.com/hostpair/install | bash
```

**npm**

```bash
npm install -g @x12i/hostpair
```

Any of the above installs the global command `hostpair`. `cctoolbox` still works as an alias.

---

## Host guide

Run this **on the host machine**.

SSH host: [host-ssh.html](https://download.x12i.com/hostpair/host-ssh.html)

```bash
hostpair host install --projects-dir <projects-dir>
hostpair host validate --projects-dir <projects-dir>
hostpair host share --path <remote-path>
```

ChatGPT host: [host-chatgpt.html](https://download.x12i.com/hostpair/host-chatgpt.html)

```bash
hostpair host install --agent chatgpt --projects-dir <projects-dir>
hostpair host validate --agent chatgpt --projects-dir <projects-dir>
hostpair host share --agent chatgpt --path <remote-path>
codex login
```

Claude host: [host-claude.html](https://download.x12i.com/hostpair/host-claude.html)

```bash
hostpair host install --agent claude --projects-dir <projects-dir>
hostpair host validate --agent claude --projects-dir <projects-dir>
hostpair host share --agent claude --path <remote-path>
claude
```

Or load a local host case file:

```bash
hostpair host install --config <case-file.json>
```

- Auto-detects the OS.
- Installs: SSH server, Node.js, Git, optional Cursor, firewall rules (Windows). A named or custom agent is installed when one is selected.
- On Windows, host install keeps an existing scoped SSH firewall rule scoped. It does not open SSH or development ports to Any unless you pass `--allow-any-ssh` or `--allow-any-dev-ports`.
- On Windows, host install sets CurrentUser execution policy to RemoteSigned when default PowerShell blocks npm `.ps1` shims, unless Group Policy locks the policy.
- Host validate checks SSH allow scope, password authentication, Windows PowerShell command startup, and coding-agent sign-in when `--agent chatgpt` or `--agent claude` is set.
- Creates `<projects-dir>` only when you pass `--projects-dir` or `projectsDir` in the config file.
- On Windows, run from an **Administrator PowerShell**.
- On Ubuntu, you'll be prompted for your `sudo` password.

The projects directory is the folder this host holds. A remote project path is a folder a client can open. Share one path, or several:

```bash
hostpair host share --path <remote-path>
hostpair host share --path <remote-path-1> --path <remote-path-2> --path <remote-path-3> --path <remote-path-4> --path <remote-path-5> --path <remote-path-6>
hostpair host share --ui
```

Then give clients `hostpair-client.json`. The file includes `sshUser`, `connectHost`, `remotePath`, `agent`, and `hostOs`. Share uses the SSH listener address when that address is unique. Pass `--connect-host` when several addresses exist.

`hostpair server ...` remains an alias for `hostpair host ...`.

Host overview: [host.html](https://download.x12i.com/hostpair/host.html)

---

## Client guide

Run this **on the client workstation**.

```bash
hostpair client install
hostpair client validate
```

SSH host: [client-ssh.html](https://download.x12i.com/hostpair/client-ssh.html)

```bash
hostpair connect --config hostpair-client.json
hostpair connect user@host --path <remote-path>
```

If the client file lists several remote project paths, pick one with `--path`. Connect with `--path` changes into that folder on Windows and Ubuntu. If the host OS cannot be inferred, HostPair prints the exact `cd` command.

ChatGPT host: [client-chatgpt.html](https://download.x12i.com/hostpair/client-chatgpt.html)

```bash
hostpair connect --config hostpair-client.json
hostpair connect user@host --agent chatgpt --path <remote-path>
```

After connect, stay in the remote project path and run `codex`. To open the remote folder in VS Code: `hostpair connect --config hostpair-client.json --open-code`, then run `codex` in that remote window.

Claude host: [client-claude.html](https://download.x12i.com/hostpair/client-claude.html)

```bash
hostpair connect --config hostpair-client.json
hostpair connect user@host --agent claude --path <remote-path>
```

After connect, stay in the remote project path and run `claude`. To open the remote folder in VS Code: `hostpair connect --config hostpair-client.json --open-code`, then run `claude` in that remote window.

The connect command prints the purpose before it opens SSH.

Cursor remote mode, for a generic SSH host:

```bash
hostpair connect user@host --open-cursor --path <remote-path>
```

VS Code remote mode, for a ChatGPT or Claude host:

```bash
hostpair connect --config hostpair-client.json --open-code
```

A client config file can supply `sshUser`, `connectHost`, `agent`, `remotePath`, `remotePaths`, and `hostOs`:

```bash
hostpair connect --config hostpair-client.json
```

Client overview: [client.html](https://download.x12i.com/hostpair/client.html)

---

## Local config file

`--config` reads a JSON object. Flags override file values. The CLI never looks up a machine inventory on its own.

```json
{
  "role": "client",
  "agent": "ssh",
  "sshUser": "<user>",
  "connectHost": "<host>",
  "remotePath": "<remote-path>",
  "hostOs": "ubuntu"
}
```

Several remote project paths keep `remotePath` as the first path and list the rest in `remotePaths`:

```json
{
  "role": "client",
  "agent": "ssh",
  "sshUser": "<user>",
  "connectHost": "<host>",
  "remotePath": "<remote-path-1>",
  "remotePaths": [
    "<remote-path-1>",
    "<remote-path-2>",
    "<remote-path-3>",
    "<remote-path-4>",
    "<remote-path-5>",
    "<remote-path-6>"
  ],
  "hostOs": "windows"
}
```

`agent` may be `ssh`, `chatgpt`, `claude`, or a custom object:

```json
{
  "role": "host",
  "agent": {
    "id": "gemini",
    "label": "Gemini CLI",
    "command": "gemini",
    "npmPackage": "<package-if-npm>",
    "loginHint": "gemini"
  },
  "projectsDir": "<projects-dir>"
}
```

If `npmPackage` is set, host install installs that package. If only `command` is set, install the CLI on the host yourself. `--agent` on the command line names a built-in use case.

Keep real case files outside this package.

---

## Command reference

| Command | Description |
|---|---|
| `hostpair agents` | List use cases and the purpose of each connect |
| `hostpair host install` | Install host-side tooling. Add `--agent` for a named coding agent |
| `hostpair host validate` | Check host-side tooling |
| `hostpair host share` | Write a client config with one or more remote project paths |
| `hostpair client install` | Install client-side tooling |
| `hostpair client validate` | Check client-side tooling |
| `hostpair connect user@host` | SSH into a host to work on host projects |
| `hostpair connect user@host --agent <id>` | SSH into a host for that agent use case |
| `hostpair connect user@host --open-cursor` | Open Cursor in remote-SSH mode |
| `hostpair connect user@host --open-code` | Open VS Code in remote-SSH mode |
| `hostpair doctor` | Run host + client checks on this machine |
| `hostpair --help` | Show usage |
| `hostpair --version` | Show version |

**Flags:** `--agent ssh\|chatgpt\|claude`, `--config <file>`, `--projects-dir <path>`, `--os ubuntu\|windows\|mac`, `--dry-run`, `--yes`, `--path <remote-path>`, `--connect-host <host>`, `--host-os ubuntu\|windows`, `--out <file>`, `--ui`, `--open-cursor`, `--open-code`, `--ssh-interface <name>`, `--ssh-local-address <address>`, `--ssh-remote-address <address>`, `--allow-any-ssh`, `--allow-any-dev-ports`

Repeat `--path` on `host share` to offer several remote project paths.

`--agent` also accepts aliases such as `generic`, `codex`, `gpt`, and `claude-code`.

---

## Use another agent

Start with the SSH host. Install the other CLI on the host, or name it in a local case file with `id`, `command`, and optional `npmPackage`. Then give clients a separate client guide.

HostPair maintainers can ship another built-in agent by adding a registry entry and separate host and client pages.

---

## What gets installed

**Host (Ubuntu):** openssh-server, git, curl, build-essential, Node.js LTS, optional Cursor. The chosen agent is installed when `--agent chatgpt`, `--agent claude`, or a custom case-file agent with `npmPackage` is used.

**Host (Windows):** OpenSSH Server, scoped firewall rules (22, 3000-3999), Node.js, Git, optional Cursor. Existing SSH scope is preserved. The chosen agent is installed under the same conditions.

**Client (Ubuntu):** openssh-client, optional Cursor.

**Client (Windows):** OpenSSH client, optional Cursor.

**Client (macOS):** optional Cursor via Homebrew.

---

## Notes

- This tool shells out to real system package managers (`apt`, `winget`, `npm`, `snap`, `brew`). `--dry-run` shows the commands first.
- Optional steps (Cursor) do not abort the whole run.
- Runtime dependencies: none. The published CLI uses the Node.js standard library.
- Guides: [overview](https://download.x12i.com/hostpair/index.html), [host](https://download.x12i.com/hostpair/host.html), [client](https://download.x12i.com/hostpair/client.html), [SSH host](https://download.x12i.com/hostpair/host-ssh.html).
