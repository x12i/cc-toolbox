# HostPair

`@x12i/hostpair` pairs an **SSH host** with **clients**. The host holds the projects and the signed-in coding agent. Clients connect to use that agent.

HostPair was previously published as `cc-toolbox`. The `cctoolbox` command remains as an alias.

Host setup and client setup are separate jobs, often done by different people. Use the host guide on the host. Use the client guide on the client.

**Why connect:** work on projects that stay on the host, using the coding agent already signed in there.

Built-in use cases:

- `--agent chatgpt` — ChatGPT via Codex CLI
- `--agent claude` — Claude Code
- `--open-cursor` — edit a host project in Cursor over SSH

The agent list is extendable. Add another coding agent in the CLI registry, then publish separate host and client guides for that agent. See [extend](https://download.x12i.com/hostpair/extend.html).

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

ChatGPT host: [host-chatgpt.html](https://download.x12i.com/hostpair/host-chatgpt.html)

```bash
hostpair host install --agent chatgpt --projects-dir <projects-dir>
hostpair host validate --agent chatgpt --projects-dir <projects-dir>
codex login
```

Claude host: [host-claude.html](https://download.x12i.com/hostpair/host-claude.html)

```bash
hostpair host install --agent claude --projects-dir <projects-dir>
hostpair host validate --agent claude --projects-dir <projects-dir>
claude
```

Or load a local host case file:

```bash
hostpair host install --config <case-file.json>
```

- Auto-detects the OS.
- Installs: SSH server, Node.js, Git, the chosen agent, optional Cursor, firewall rules (Windows).
- Creates `<projects-dir>` only when you pass `--projects-dir` or `projectsDir` in the config file.
- On Windows, run from an **Administrator PowerShell**.
- On Ubuntu, you'll be prompted for your `sudo` password.

Then give clients the connection card: SSH user, host, remote path, and agent.

`hostpair server ...` remains an alias for `hostpair host ...`.

Host overview: [host.html](https://download.x12i.com/hostpair/host.html)

---

## Client guide

Run this **on the client workstation**.

```bash
hostpair client install
hostpair client validate
```

ChatGPT host: [client-chatgpt.html](https://download.x12i.com/hostpair/client-chatgpt.html)

```bash
hostpair connect user@host --agent chatgpt --path <remote-path>
```

After SSH: `cd <remote-path>` then `codex`.

Claude host: [client-claude.html](https://download.x12i.com/hostpair/client-claude.html)

```bash
hostpair connect user@host --agent claude --path <remote-path>
```

After SSH: `cd <remote-path>` then `claude`.

The connect command prints the purpose before it opens SSH.

Cursor remote mode:

```bash
hostpair connect user@host --open-cursor --path <remote-path>
```

A client config file can supply `sshUser`, `connectHost`, `agent`, and `remotePath`:

```bash
hostpair connect --config <client-case.json>
```

Client overview: [client.html](https://download.x12i.com/hostpair/client.html)

---

## Local config file

`--config` reads a JSON object. Flags override file values. The CLI never looks up a machine inventory on its own.

```json
{
  "role": "host",
  "agent": "chatgpt",
  "projectsDir": "<projects-dir>",
  "sshUser": "<user>",
  "connectHost": "<host>",
  "remotePath": "<remote-path>"
}
```

Keep real case files outside this package.

---

## Command reference

| Command | Description |
|---|---|
| `hostpair agents` | List use cases and the purpose of each connect |
| `hostpair host install` | Install host-side tooling for one agent |
| `hostpair host validate` | Check host-side tooling |
| `hostpair client install` | Install client-side tooling |
| `hostpair client validate` | Check client-side tooling |
| `hostpair connect user@host --agent <id>` | SSH into a host for that agent use case |
| `hostpair connect user@host --open-cursor` | Open Cursor in remote-SSH mode |
| `hostpair doctor` | Run host + client checks on this machine |
| `hostpair --help` | Show usage |
| `hostpair --version` | Show version |

**Flags:** `--agent chatgpt\|claude`, `--config <file>`, `--projects-dir <path>`, `--os ubuntu\|windows\|mac`, `--dry-run`, `--yes`, `--path <remote-path>`, `--open-cursor`

`--agent` also accepts aliases such as `codex`, `gpt`, and `claude-code`.

---

## Extend with another agent

Add a new entry to the agent registry with:

- `id`, `label`, `command`, `npmPackage`, `loginHint`
- `purpose`, `hostPurpose`, `connectPurpose`, `afterConnect`
- optional aliases and Windows PATH fallbacks

Host install, validate, `hostpair agents`, and connect purpose text all read that registry. Then add a host page and a separate client page.

---

## What gets installed

**Host (Ubuntu):** openssh-server, git, curl, build-essential, Node.js LTS, the chosen agent, optional Cursor.

**Host (Windows):** OpenSSH Server, firewall rules (22, 3000-3999), Node.js, Git, the chosen agent, optional Cursor.

**Client (Ubuntu):** openssh-client, optional Cursor.

**Client (Windows):** OpenSSH client, optional Cursor.

**Client (macOS):** optional Cursor via Homebrew.

---

## Notes

- This tool shells out to real system package managers (`apt`, `winget`, `npm`, `snap`, `brew`). `--dry-run` shows the commands first.
- Optional steps (Cursor) do not abort the whole run.
- Runtime dependencies: none. The published CLI uses the Node.js standard library.
- Guides: [overview](https://download.x12i.com/hostpair/index.html), [host](https://download.x12i.com/hostpair/host.html), [client](https://download.x12i.com/hostpair/client.html).
