# @x12i/cc-toolbox

One CLI to turn a machine into an **SSH host** or a **client**, then connect them for a named use case.

**Why connect:** work on projects that stay on the host, using the coding agent already signed in there.

Built-in use cases:

- `--agent chatgpt` — ChatGPT via Codex CLI. Sign in with ChatGPT on the host. Clients SSH in and run `codex`.
- `--agent claude` — Claude Code. Sign in on the host. Clients SSH in and run `claude`.
- `--open-cursor` — edit a host project in Cursor over SSH.

The agent list is extendable. Add another coding agent in the CLI registry, then use the same host/client commands with the new `--agent` id. See [extend](https://download.x12i.com/cc-toolbox/extend.html).

Machine-specific values such as usernames, hostnames, addresses, and project paths are **not** baked into this package. Pass them at runtime, or load a local JSON file with `--config`.

Public instructions: [download.x12i.com/cc-toolbox](https://download.x12i.com/cc-toolbox/index.html)

---

## Install

Requires Node.js + npm.

**Windows**

```powershell
irm https://download.x12i.com/cc-toolbox/install.ps1 | iex
```

**macOS / Linux**

```bash
curl -fsSL https://download.x12i.com/cc-toolbox/install | bash
```

**npm**

```bash
npm install -g @x12i/cc-toolbox
```

Any of the above installs the same global command: `cctoolbox`

List the current use cases:

```bash
cctoolbox agents
```

---

## Use cases

### ChatGPT host

Purpose: clients connect so they can use the host ChatGPT session on host projects.

```bash
cctoolbox host install --agent chatgpt --projects-dir <projects-dir>
codex login
cctoolbox connect user@host --agent chatgpt --path <remote-path>
```

After SSH: `cd <remote-path>` then `codex`.

Guide: [ChatGPT use case](https://download.x12i.com/cc-toolbox/chatgpt.html)

### Claude host

Purpose: clients connect so they can use the host Claude Code session on host projects.

```bash
cctoolbox host install --agent claude --projects-dir <projects-dir>
claude
cctoolbox connect user@host --agent claude --path <remote-path>
```

After SSH: `cd <remote-path>` then `claude`.

Guide: [Claude use case](https://download.x12i.com/cc-toolbox/claude.html)

---

## Host setup

Run this **on the host machine**.

```bash
cctoolbox host install --agent chatgpt --projects-dir <projects-dir>
cctoolbox host install --agent claude --projects-dir <projects-dir>
```

Or load a local case file:

```bash
cctoolbox host install --config <case-file.json>
```

- Auto-detects the OS.
- Installs: SSH server, Node.js, Git, the chosen agent, optional Cursor, firewall rules (Windows).
- Creates `<projects-dir>` only when you pass `--projects-dir` or `projectsDir` in the config file.
- On Windows, run from an **Administrator PowerShell**.
- On Ubuntu, you'll be prompted for your `sudo` password.

Preview without making changes:

```bash
cctoolbox host install --agent chatgpt --projects-dir <projects-dir> --dry-run
```

Skip confirmation prompts:

```bash
cctoolbox host install --config <case-file.json> --yes
```

Then validate:

```bash
cctoolbox host validate --config <case-file.json>
```

Sign in once **on the host**, using the command for that agent (`codex login` or `claude`). After that, clients that SSH in reuse the host session.

`cctoolbox server ...` remains an alias for `cctoolbox host ...`.

---

## Client setup

Run this **on each client workstation**.

```bash
cctoolbox client install
cctoolbox client validate
```

Connect for a named use case:

```bash
cctoolbox connect user@host --agent chatgpt --path <remote-path>
cctoolbox connect user@host --agent claude --path <remote-path>
```

The connect command prints the purpose before it opens SSH.

Or launch Cursor in remote mode:

```bash
cctoolbox connect user@host --open-cursor --path <remote-path>
```

A client config file can supply `sshUser`, `connectHost`, `agent`, and `remotePath`:

```bash
cctoolbox connect --config <client-case.json>
```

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
| `cctoolbox agents` | List use cases and the purpose of each connect |
| `cctoolbox host install` | Install host-side tooling for one agent |
| `cctoolbox host validate` | Check host-side tooling |
| `cctoolbox client install` | Install client-side tooling |
| `cctoolbox client validate` | Check client-side tooling |
| `cctoolbox connect user@host --agent <id>` | SSH into a host for that agent use case |
| `cctoolbox connect user@host --open-cursor` | Open Cursor in remote-SSH mode |
| `cctoolbox doctor` | Run host + client checks on this machine |
| `cctoolbox --help` | Show usage |
| `cctoolbox --version` | Show version |

**Flags:** `--agent chatgpt\|claude`, `--config <file>`, `--projects-dir <path>`, `--os ubuntu\|windows\|mac`, `--dry-run`, `--yes`, `--path <remote-path>`, `--open-cursor`

`--agent` also accepts aliases such as `codex`, `gpt`, and `claude-code`.

---

## Extend with another agent

Add a new entry to the agent registry with:

- `id`, `label`, `command`, `npmPackage`, `loginHint`
- `purpose`, `hostPurpose`, `connectPurpose`, `afterConnect`
- optional aliases and Windows PATH fallbacks

Host install, validate, `cctoolbox agents`, and connect purpose text all read that registry. Then add a public use-case page and keep machine-specific values in local config.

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
- Guides: [overview](https://download.x12i.com/cc-toolbox/index.html), [ChatGPT](https://download.x12i.com/cc-toolbox/chatgpt.html), [Claude](https://download.x12i.com/cc-toolbox/claude.html), [host](https://download.x12i.com/cc-toolbox/host.html), [client](https://download.x12i.com/cc-toolbox/client.html), [extend](https://download.x12i.com/cc-toolbox/extend.html).
