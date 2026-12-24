# Tex2Lean CLI

Tex2Lean turns mathematical results from a paper into a Lean 4 project. It reads
the paper, translates its mathematical model and pseudocode, and works on proofs
checked by Lean. It is designed primarily for papers about algorithms.

This repository provides CLI downloads, installation instructions, and the issue
tracker. **For CLI and VS Code getting-started guides, visit
[tex2lean.com](https://tex2lean.com).**

## Install

With Node.js 22.14 or newer and npm:

```sh
npm install -g tex2lean
```

Or run without a global install:

```sh
npx tex2lean --help
```

The standalone installers below include their own runtime.

On macOS and Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/meelgroup/tex2lean-releases/main/install.sh | sh
```

On Windows, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/meelgroup/tex2lean-releases/main/install.ps1 | iex
```

The installer downloads the executable for your platform and verifies it against
`checksums.txt` from the release. No separate Node installation is required.
On macOS and Linux, ensure `~/.local/bin` is on your `PATH`.

Check your installation:

```sh
tex2lean --version
tex2lean --help
```

For manual installation, download the executable for your platform from the
[latest release](https://github.com/meelgroup/tex2lean-releases/releases/latest)
and verify its SHA-256 against `checksums.txt`. The installer scripts are
available as [install.sh](install.sh) and [install.ps1](install.ps1).

## Requirements

- Git. Tex2Lean installs Lean, but does not install Git.
- A supported model connection, one of:
  - a signed-in Claude Code or Codex CLI;
  - an Anthropic, OpenAI, or OpenRouter API key;
  - an OpenCode Go subscription, or a local model served through OpenCode.
- Disk space for Lean and its libraries. The initial Mathlib build can take
  time and requires several gigabytes.

The CLI runs on macOS, Linux, and Windows without an editor. **Automated
proofs require Linux**, Bubblewrap (`bwrap`) and permission to create PID
namespaces. Run the CLI inside WSL2 on Windows, or inside a Linux VM or a
remote Linux host on macOS. Install Tex2Lean and configure your provider
in that environment.

`tex2lean setup` checks the host. It leaves system packages and permissions
unchanged. If Bubblewrap is missing on Debian or Ubuntu, run
`sudo apt install bubblewrap` and repeat setup. If a cluster blocks PID
namespaces, ask the administrator for a compatible node. You can still set
up Lean, scan a paper and recheck existing proofs. Proof commands repeat
the check before calling a model.

## Get started

Open a terminal in the folder containing your paper's `.tex` files and start the
interactive interface:

```sh
cd /path/to/your/paper
tex2lean
```

Then type these in order, replacing `t1` with an identifier from your scan:

| Type | To |
| --- | --- |
| `/provider` | Choose and connect a model provider. |
| `/setup` | Prepare Lean and its libraries, once per machine. |
| `/scan` | Read the paper and list its results. |
| `/browse` | Search the results and preview a statement. |
| `/formalize t1` | State one result in Lean, review it, and prove it. |
| `/review t1` | Compare the paper's statement with the Lean declaration. |

The command box stays at the bottom, with a compact snapshot of current work
just above it. Type `/help` for every command. You can also select another
folder with `tex2lean --project DIR`.

Direct commands remain available for scripts and individual operations:

```sh
cd /path/to/your/paper
tex2lean connect
tex2lean setup
tex2lean scan
tex2lean targets
```

`connect` configures your model connection. `setup` prepares the Lean environment.
`scan` reads the paper and lists its results; `targets` shows their identifiers
and status. LaTeX source gives the best results. PDF import is also available
when `pdftotext` or `mutool` is installed.

To work on a selected result, substitute its identifier for `t1`:

```sh
tex2lean formalize t1
```

`formalize` prepares the statement, asks you to review the generated Lean when
required, and continues into proving. Without an identifier it offers a result
picker. `plan` remains a compatibility alias; `prove` works on an existing plan.

To plan and prove the remaining results in order:

```sh
tex2lean all
```

## Autonomous mode

For one invocation:

```sh
tex2lean formalize t1 --autonomous
```

To save the preference for this project, shared with VS Code:

```sh
tex2lean autonomy on
tex2lean autonomy status
tex2lean formalize t1
tex2lean autonomy off
```

The interactive prompt accepts `/autonomy on`, `/autonomy off`, and
`/autonomy status`, as well as `/formalize t1`. The invocation flag locks autonomy
on until that invocation ends.

Autonomy uses declared answers to routine run questions, including the initial
statement review. It still stops for decisions requiring the author, such as
major statement changes. It does not authorize publishing. `--yes` instead takes
the first offered action where permitted; it is a different policy. Choosing the
paper root, model connection, or requested results may still need your input.

## Models and configuration

Use `tex2lean connect` to configure authentication. You can select a provider
and model on a command:

```sh
tex2lean prove t1 --provider codex-cli
tex2lean prove t1 --provider claude-cli
tex2lean prove t1 --provider openrouter --model <model-slug>
```

For OpenRouter, set `OPENROUTER_API_KEY` and choose a model that supports tool
calling. OpenRouter runs with local file and Lean tools and does not require
Claude Code or Codex to be installed.

For an OpenCode Go subscription, run `opencode auth login opencode` once, then
choose **OpenCode Go** in `/provider` or `tex2lean connect`. You can set
`OPENCODE_API_KEY` instead. If the sign-in expires, run the login command again.

Use `--project DIR` to work in another paper folder, and `--agents N` to set
worker concurrency. Run `tex2lean --help` for all options and supported providers.

## Shared actions with VS Code

CLI operations and VS Code work buttons dispatch to the same command handlers.
They share setup checks, project ownership, formalization, proof work, and saved
state. The interfaces provide different ways to enter arguments and view results.

| VS Code action | CLI command |
| --- | --- |
| Formalize selected results | `formalize t1 t2` or `formalize` to pick results |
| Prove a result | `prove t1` |
| Update formalization | `update t1` |
| Audit formalization | `audit t1` |
| Recheck Lean | `recheck t1` |
| Resume a batch | `resume-batch` |
| Formalize a prior-work field | `prove-prior FIELD` |
| Refresh Model statements | `refresh-model` |
| Cost optimization | `optimize on`, `optimize off`, `optimize status` |

These names also work as slash commands. `prove` without an identifier and
`run-briefs` run the current prepared plan. An explicit identifier always selects
that result. Source links and panels use editor navigation in VS Code and file
locations in the terminal; editor text selection remains an editor input method.

## Pause, Resume, and check

In fullscreen mode, use **Esc** or `/pause` to pause, and **Ctrl+C** or `/stop`
to stop active work while keeping the session open. Direct commands retain the
**p** pause shortcut and **Ctrl+C** exit behavior. Resume saved
work with:

```sh
tex2lean resume t1
```

The CLI and the VS Code extension share project state. Only one Tex2Lean run can
work on a project at a time; pause the current run before switching between them.

Useful inspection commands:

| Command | Purpose |
| --- | --- |
| `tex2lean targets` | List results and their status. |
| `tex2lean show t1` | Locate a result in the paper. |
| `tex2lean lean t1` | Locate its Lean file and declaration. |
| `tex2lean check` | Check the development's build and proof obligations. |
| `tex2lean proved t1` | Inspect the assumptions behind a finished theorem. |
| `tex2lean handoff` | Compare the Lean development with the paper. |

## Interactive terminal

Run `tex2lean` without a command to open the fullscreen interface. It requires
interactive stdin, stdout, and stderr with raw input support. Redirected streams
and `TERM=dumb` use plain output; `--help` always prints help.

- Type `/` to list the commands and keep typing to filter them. Tab completes a
  name, and the up/down arrows browse this session's input history.
- PageUp and PageDown scroll the transcript above the input box.
- During work, `/help`, `/status`, `/log`, the inspection commands below, and
  notes remain available. Commands that start or change work require the current
  operation to settle first.
- To copy text, select it with your terminal as usual. Ctrl+G turns Tex2Lean's
  own mouse controls on and off.
- Esc or `/pause` pauses active work. Ctrl+C or `/stop` stops it. Both keep the
  interface open, so you can use `/resume t1` or another command afterwards.
- When idle, Ctrl+C clears a draft; on empty input it exits. `/quit` stops active
  work, waits for cleanup, and exits.
- Questions temporarily take keyboard focus and restore your draft afterwards.
  Secret input is masked and excluded from history.

| When you want to | Type |
| --- | --- |
| Ask a question without requesting edits | `/ask <question>` |
| Give the proof workers guidance | `/say <instruction>` |
| Change a statement waiting for your review | `/change <request>` |
| Follow a proof and its dependencies | `/proof`, `/workers` |
| See uncommitted Lean changes | `/diff` |
| Change the model or number of workers | `/model`, `/agents` |
| See usage and any cost estimate | `/cost` |

You can also type without a slash. A question is answered, which can make model
calls. An instruction such as "Try induction" can become guidance for the
workers. A request such as "Formalize the main theorem" is offered as a command
for you to confirm.

Direct interactive commands can still leave you at the traditional
`tex2lean>` prompt. Its existing controls remain available.

## Upgrade

```sh
tex2lean upgrade
```

For an npm installation, update with `npm install -g tex2lean@latest`.
For a standalone installation, you can also rerun the installer.

Updating Tex2Lean preserves existing projects' toolchains, dependency locks,
source edits, and checkpoints. New defaults apply to new projects. Opening an
existing project reads its authored pins without rewriting `formalize.json`.

Explicit setup can adopt shared immutable dependency sources with a separate
writable Lake build view for each project. Ordinary `lake build` continues to
work and can regenerate missing cached artifacts. Setup may add a missing Lake
cache setting after checking it; explicit settings are preserved. Failed and
interrupted preparations retain their files and diagnostics.

## Logs

CLI and VS Code sessions save timestamped diagnostics under
`.tex2lean/logs/` in the paper directory. The terminal shows the current file at
startup and with `/log`; VS Code lists it in the Tex2Lean output channel.
Logs survive closing the interface. Formalization failures show a short summary;
the saved log contains the full diagnostics.

## Report a problem

[Open an issue](https://github.com/meelgroup/tex2lean-releases/issues/new/choose)
and include the output of `tex2lean --version`, the command you ran, and the
relevant log excerpt. Use `/log` at the interactive prompt to find recent logs.
Review logs before posting and remove information you do not want to share
publicly.

Questions can also be sent to [meel@cs.toronto.edu](mailto:meel@cs.toronto.edu).

## Source and license

Tex2Lean's source is not currently public. This repository distributes release
artifacts and hosts the issue tracker. See [LICENSE](LICENSE) for usage terms.

Built at Georgia Tech.
