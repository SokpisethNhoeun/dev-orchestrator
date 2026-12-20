# Antigravity

Verified against Antigravity documentation (App 2.42.0, CLI 1.5.30, IDE 2.10.0; local changelog from CLI 1.5.27) on 2026-12-19, and by live `agy -p` runs on CLI 1.6.1 on 2026-12-19. Lines marked "observed" come from those runs. When this file and the current session disagree about tools, menus or paths, trust what the session shows.

Antigravity runs as the desktop App, the terminal CLI `agy`, and the IDE (the standalone Antigravity IDE and the IDE extensions). Capabilities differ by surface, so check your own session before stating any of them to the user.

## Invocation

- App and CLI: every skill in a scanned skills folder appears in the `/` menu as `/<skill-name>`, so the user types `/dev-orchestrator <task>`.
- The text after the command reaches you as the user's prompt. There is no `$ARGUMENTS` placeholder or other substitution. Treat that text as the task.
- Standalone IDE: the docs describe only automatic activation from the skill's `description` and the user naming the skill in the prompt (for example "use the dev-orchestrator skill to add CSV export"). Typing `/dev-orchestrator` in the IDE is not documented. When the skill is named in prose, the task is the rest of the message.
- On any surface you may be activated automatically from the description. The task is then the user's message.

## Asking the user

- No question tool is documented. Local changelog only: the CLI has an interactive `ask_question` tool. When `ask_question` is in your tool list and someone can answer, use it for every question (stages 2 and 3, the extras offer after the stage 10 report, and any other) and follow the core "Questions" rules. Otherwise ask in plain numbered text and end the turn.
- Under `agy -p`, `ask_question` is in the tool list but returns "User Skipped" (observed, CLI 1.6.1). In a print-mode run do not use it: ask in plain text and end the turn. In any session, a "User Skipped" result means no answer, not a choice or a decline.
- Subagents cannot ask the user. Local changelog only: subagents run without interactive tools by default, and headless runs skip subagent questions. Questions come back to you, as `delegation.md` already requires.
- `agy -p` (print mode) runs one turn and nobody can answer. The docs say tools that need approval are soft-denied and the run continues. Observed on CLI 1.6.1: a denied command ended the turn with an empty response and the stderr message "no output produced", so prefer commands the session already allows. If you need a stage 2 or 3 answer, put the question in your response and end the turn. Extras are offered as the numbered menu at the end of the stage 10 report; the task is complete without a reply. The caller can answer by resuming the same conversation with `agy -p --continue "<answer>"` or `agy -p --conversation <id> "<answer>"`; the JSON output carries `conversation_id`.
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

## Not verified

- Whether `/dev-orchestrator` works in the standalone IDE.
- How an agent detects its own capabilities. The tool-list check above is an inference.
- `ask_question` with a person answering, and `ask_question` or `update_steps` outside `agy -p`. Their print-mode behaviour above was observed; the rest comes from the local CLI changelog.
- Whether any tool lets an agent or skill start `/swarm`, `/teamwork` or `/boost`.
- Subagent workspace modes in the CLI and IDE.

Observed on CLI 1.6.1 (2026-12-19), no longer open: `agy -p "/dev-orchestrator <task>"` expands the skill (the stream's init event lists it under `expanded_commands`, and the agent then read this file), and the print-mode behaviour of `ask_question`, `update_steps` and denied commands described above.

Sources: antigravity.google/docs pages skills, ide/skills, customization-discovery, slash-commands, at-mentions, rules, subagents, swarm, teamwork, dynamic-workflows, migration/workflows-to-skills, ide/workflows, cli/reference, cli/headless, artifacts; local `agy --help` and `agy changelog`.
