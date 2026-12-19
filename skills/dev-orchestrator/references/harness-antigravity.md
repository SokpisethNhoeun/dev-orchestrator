# Antigravity

Verified against Antigravity documentation (App 2.42.0, CLI 1.5.30, IDE 2.10.0; local changelog from CLI 1.5.27) on 2026-12-19, and by live `agy -p` runs on CLI 1.6.1 on 2026-12-19. Lines marked "observed" come from those runs. When this file and the current session disagree about tools, menus or paths, trust what the session shows.

Antigravity runs as the desktop App, the terminal CLI `agy`, and the IDE (the standalone Antigravity IDE and the IDE extensions). Capabilities differ by surface, so check your own session before stating any of them to the user.

## Invocation

- App and CLI: every skill in a scanned skills folder appears in the `/` menu as `/<skill-name>`, so the user types `/dev-orchestrator <task>`.
- The text after the command reaches you as the user's prompt. There is no `$ARGUMENTS` placeholder or other substitution. Treat that text as the task.
- Standalone IDE: the docs describe only automatic activation from the skill's `description` and the user naming the skill in the prompt (for example "use the dev-orchestrator skill to add CSV export"). Typing `/dev-orchestrator` in the IDE is not documented. When the skill is named in prose, the task is the rest of the message.
- On any surface you may be activated automatically from the description. The task is then the user's message.

## Asking the user

- No question tool is documented. Local changelog only: the CLI has an interactive `ask_question` tool. When `ask_question` is in your tool list and someone can answer, use it for every question (stages 2, 3, 8 and any other) and follow the core "Questions" rules. Otherwise ask in plain numbered text and end the turn.
- Under `agy -p`, `ask_question` is in the tool list but returns "User Skipped" (observed, CLI 1.6.1). In a print-mode run do not use it: ask in plain text and end the turn. In any session, a "User Skipped" result means no answer, not a choice or a decline.
- Subagents cannot ask the user. Local changelog only: subagents run without interactive tools by default, and headless runs skip subagent questions. Questions come back to you, as `delegation.md` already requires.
- `agy -p` (print mode) runs one turn and nobody can answer. The docs say tools that need approval are soft-denied and the run continues. Observed on CLI 1.6.1: a denied command ended the turn with an empty response and the stderr message "no output produced", so prefer commands the session already allows. If you need a stage 2, 3 or 8 answer, put the question in your response and end the turn. The caller can answer by resuming the same conversation with `agy -p --continue "<answer>"` or `agy -p --conversation <id> "<answer>"`; the JSON output carries `conversation_id`.
- You cannot see from the docs whether you were started with `-p`. Inference: if the prompt or tool list shows no way to get an answer back, behave as in print mode.

## Execution modes

How to check (inference, not documented): look at the tools you actually have. Local changelog only: an agent that has `invoke_subagent` also gets a roster of available subagents and usage instructions in its system prompt (a `<subagents>` section).

**Single Agent**

- Always available. You do the work with your own tools.

**Subagents**

- Available when `invoke_subagent` is in your tool list (inference). Docs list subagents for the App, CLI and IDE extensions on all plans.
- Start a worker with `invoke_subagent`, naming a subagent from your roster: built-in `research`, `browser`, `image-generator` or `self` (a clone of you), or a custom one. Use `define_subagent` to create a transient subagent from your brief when no saved definition fits. Put the full brief from `delegation.md` in the initial prompt.
- Several subagents can run at once; they run asynchronously. Agents exchange messages with `send_message` by conversation ID. Messaging an idle subagent wakes it with its context intact. A killed subagent cannot be revived; start a new one.
- Limits: subagents do not inherit your conversation history. Nesting is capped at 10 levels below the primary agent. Subagents inherit your allowed command prefixes, file read and write scopes, and sandbox settings, and their approval requests go to the user.
- Isolated workspaces: the App documents per-subagent workspace modes `inherit`, `branch` (a Git worktree) and `share`. The CLI and IDE docs do not describe them, so outside the App assume subagents share your workspace and apply the file ownership rules.
- The `browser` subagent: in the CLI, and on business or enterprise accounts, the user must connect Chrome with `/browser` first. In the App on personal accounts the agent can launch it directly.
- Known issue: a misspelled or unmapped tool name in a custom subagent's `tools` list can hang that subagent.

**Agent Team**

- Antigravity's team features are `/swarm` (all plans; business and enterprise accounts need admin approval), `/teamwork` (paid plans only) and `/boost` (paid plans only). The user starts each one by typing the command. You cannot start them. Local changelog only: the swarm skill is no longer offered to the agent.
- Exclude Agent Team from runnable choices. Explain that the user can start it separately with `/swarm`. Mention `/teamwork` and `/boost` only as paid-plan options.
- Never claim to be running a team, and do not relabel subagents that message each other as a team.
- If the user explicitly requests Agent Team, tell them to type `/swarm <task>` and end your turn. If they want this conversation to continue the task instead, ask them to choose Subagents or Single Agent.
- Dynamic Workflows (`/run-workflow`, App and CLI) let the agent write a Python script that runs many agents in parallel or in sequence. Each script needs the user's approval. Use it only when the user asks for a workflow; it is not Agent Team.

## Task tracking

- No agent task-list tool is documented. Local changelog only: an interactive `update_steps` tool exists in the CLI; use it if it is in your tool list. Observed: it worked in an `agy -p` run on CLI 1.6.1.
- The docs describe implementation plan artifacts produced in planning, and CLI panels (`/agents`, `/tasks`) where the user can watch subagents and background tasks. These are views for the user, not task state you can write.
- Otherwise keep the plan in your messages and follow the core's Continuity rules for a tracking file.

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

- Whether `/dev-orchestrator` works in the standalone IDE.
- How an agent detects its own capabilities. The tool-list check above is an inference.
- `ask_question` with a person answering, and `ask_question` or `update_steps` outside `agy -p`. Their print-mode behaviour above was observed; the rest comes from the local CLI changelog.
- Whether the IDE reads `~/.agents/skills/`. The docs list only the App and CLI.
- Whether any tool lets an agent or skill start `/swarm`, `/teamwork` or `/boost`.
- Subagent workspace modes in the CLI and IDE.

Observed on CLI 1.6.1 (2026-12-19), no longer open: `agy -p "/dev-orchestrator <task>"` expands the skill (the stream's init event lists it under `expanded_commands`, and the agent then read this file), and the print-mode behaviour of `ask_question`, `update_steps` and denied commands described above.

Sources: antigravity.google/docs pages skills, ide/skills, customization-discovery, slash-commands, at-mentions, rules, subagents, swarm, teamwork, dynamic-workflows, migration/workflows-to-skills, ide/workflows, cli/reference, cli/headless, artifacts; local `agy --help` and `agy changelog`.
