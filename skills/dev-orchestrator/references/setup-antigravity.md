# Antigravity setup

Verified against Antigravity documentation (App 2.42.0, CLI 1.5.30, IDE 2.10.0; local changelog from CLI 1.5.27) on 2026-12-19, and by live `agy -p` runs on CLI 1.6.1 on 2026-12-19. Lines marked "observed" come from those runs. When this file and the current session disagree about tools, menus or paths, trust what the session shows.

Antigravity runs as the desktop App, the terminal CLI `agy`, and the IDE (the standalone Antigravity IDE and the IDE extensions). Capabilities differ by surface, so check your own session before stating any of them to the user.

Read this only before you create harness configuration at stage 5 or edit instruction files at stage 9.

## Configuration paths

Folders are scanned one level deep. On a name clash, the workspace beats `~/.gemini/config/`, which beats `~/.agents/skills/`, which beats built-ins. The CLI-only skill folders outrank all of these in the CLI.

| Item | Workspace (repo) | Global | Read by |
| --- | --- | --- | --- |
| Skills | `.agents/skills/<name>/SKILL.md` | `~/.gemini/config/skills/<name>/SKILL.md` | App, CLI, IDE |
| Skills, legacy | `.agent/skills/<name>/SKILL.md` | `~/.gemini/antigravity/skills/<name>/` | workspace: all; global: IDE |
| Skills, cross-tool | none | `~/.agents/skills/<name>/` | App, CLI |
| Skills, CLI only | none | `~/.gemini/antigravity-cli/skills/`, `~/.gemini/skills/` | CLI |
| Custom subagents | `.agents/agents/<name>.md` or `.agents/agents/<name>/agent.md` | `~/.gemini/config/agents/<name>.md` or `.../<name>/agent.md` | App, CLI, IDE |
| Rules | `.agents/rules/*.md` (legacy `.agent/rules/*.md`) | `~/.gemini/config/rules/*.md` | App, CLI, IDE |

Custom subagent file: YAML frontmatter, then a Markdown body that becomes the subagent's system prompt.

```yaml
---
name: api-reviewer            # required
description: Reviews API changes for auth and validation gaps.  # required; used to decide delegation
tools: [read_file, run_command, send_message]  # include send_message if it must report back
model: inherit                # inherit | flash | pro
---
```

Optional fields also include `subagent`, `mainAgent`, `commandExecutionPolicy` (`off`, `auto`, `eager`, `sandbox`; default `sandbox`), `mcpServers`, `skills`, `rules`, `agents`, `hooks` and `excludeDefaultComponents`. In the App, workspace custom agents stay blocked in Restricted Mode until the user trusts the folder; rules and skills load without trust.

Rules file in `rules/`: frontmatter with a valid `trigger` is required. A file with no frontmatter or an unknown trigger (such as `alwaysOn`) is dropped silently.

```yaml
---
trigger: glob                 # always_on | model_decision | glob | manual
description: Conventions for API handlers.  # required for model_decision
globs: "src/api/**/*.ts"      # required for glob
---
```

Markdown workflows (`.agents/workflows/`, `~/.gemini/config/global_workflows/`) are deprecated, and a skill with the same name overrides them. Do not create workflow files.

Stage 5 creates only what the selected workflow will use. A brief passed to `define_subagent` or `invoke_subagent` usually replaces a saved agent file.

## Instruction files

- Antigravity reads `AGENTS.md` and `GEMINI.md` in the workspace folder and in each parent folder up to the repository root, plus `.agents/AGENTS.md` and `.agents/GEMINI.md`. These are always on and need no frontmatter; an optional `description` or `summary` is used when rules are over budget.
- It does not load `AGENTS.md` or `GEMINI.md` from subfolders below the workspace folder. Put directory-specific guidance in a `.agents/rules/*.md` file with `trigger: glob` instead.
- Global: `~/.gemini/AGENTS.md`, `~/.gemini/GEMINI.md` and their `~/.gemini/config/` copies. Do not edit global files without the user's authorization.
- Limits: 24,000 bytes per file, counted after `@[label](path)` includes; longer files are truncated. Global rules and `always_on` rules share a 20,000-token budget, and when it overflows the largest files are reduced to one-line pointers.
- Multi-harness projects: keep `AGENTS.md` as the shared source. Antigravity reads it directly, so it needs no adapter. Do not copy its content into `GEMINI.md`, since both files load and duplicates spend the shared budget. Put Antigravity-only guidance in a small `.agents/rules/<name>.md`.

## Not verified

- Whether the IDE reads `~/.agents/skills/`. The docs list only the App and CLI.

Sources: antigravity.google/docs pages skills, ide/skills, customization-discovery, slash-commands, at-mentions, rules, subagents, swarm, teamwork, dynamic-workflows, migration/workflows-to-skills, ide/workflows, cli/reference, cli/headless, artifacts; local `agy --help` and `agy changelog`.
