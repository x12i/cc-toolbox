# @x12i/cc-toolbox

One CLI to turn a machine into an **SSH host** or a **client**, then connect them.

The host runs the coding agent. Clients SSH in and work on projects that live on the host.

- `--agent chatgpt` installs Codex CLI. Sign in with ChatGPT on the host.
- `--agent claude` installs Claude Code. Sign in on the host.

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

Sign in once **on the host**:

```bash
codex login
```

or

```bash
claude
```

After that, clients that SSH in reuse the host session.

`cctoolbox server ...` remains an alias for `cctoolbox host ...`.

---

## Client setup

Run this **on each client workstation**.

```bash
cctoolbox client install
cctoolbox client validate
```

Connect:

```bash
cctoolbox connect user@host --agent chatgpt --path <remote-path>
```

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
| `cctoolbox host install` | Install host-side tooling |
| `cctoolbox host validate` | Check host-side tooling |
| `cctoolbox client install` | Install client-side tooling |
| `cctoolbox client validate` | Check client-side tooling |
| `cctoolbox connect user@host` | SSH into a host |
| `cctoolbox connect user@host --open-cursor` | Open Cursor in remote-SSH mode |
| `cctoolbox doctor` | Run host + client checks on this machine |
| `cctoolbox --help` | Show usage |
| `cctoolbox --version` | Show version |

**Flags:** `--agent chatgpt\|claude`, `--config <file>`, `--projects-dir <path>`, `--os ubuntu\|windows\|mac`, `--dry-run`, `--yes`, `--path <remote-path>`, `--open-cursor`

---

## What gets installed

**Host (Ubuntu):** openssh-server, git, curl, build-essential, Node.js LTS, the chosen agent (`@openai/codex` or `@anthropic-ai/claude-code`), optional Cursor.

**Host (Windows):** OpenSSH Server, firewall rules (22, 3000-3999), Node.js, Git, the chosen agent, optional Cursor.

**Client (Ubuntu):** openssh-client, optional Cursor.

**Client (Windows):** OpenSSH client, optional Cursor.

**Client (macOS):** optional Cursor via Homebrew.

---

## Notes

- This tool shells out to real system package managers (`apt`, `winget`, `npm`, `snap`, `brew`). `--dry-run` shows the commands first.
- Optional steps (Cursor) do not abort the whole run.
- Runtime dependencies: none. The published CLI uses the Node.js standard library.
- Guides: [overview](https://download.x12i.com/cc-toolbox/index.html), [host](https://download.x12i.com/cc-toolbox/host.html), [client](https://download.x12i.com/cc-toolbox/client.html).
