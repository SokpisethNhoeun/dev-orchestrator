# Codex

Verified against Codex documentation and source (CLI 0.170.0 locally, 0.179.0 latest) on 2026-12-19, and by live `codex exec` runs on CLI 0.170.0 on 2026-12-19, including Single Agent and Subagents runs. Orca interactive choices checked with a user on 2026-12-19.
When this file and the current session disagree, trust what the session shows: your tool list, tool descriptions and tool errors.

Claims marked "(source)" come from the openai/codex source code, not the documentation. Claims marked "(inference)" are conclusions drawn from documented or source facts and were not observed directly. Claims marked "(observed)" come from those live runs.

## Invocation

- The user invokes the skill by mentioning it: `$dev-orchestrator <task>`. They can also pick it from the `/skills` picker, which inserts the skill so their next message follows it.
- Codex may also select the skill implicitly when the request matches it, unless `agents/openai.yaml` sets `policy.allow_implicit_invocation: false`.
- `/dev-orchestrator` is not available in the Codex CLI. The CLI slash menu holds only built-in commands (source). Custom prompts (`~/.codex/prompts/`, `/prompts:<name>`) are deprecated in the docs and are not supported by current CLI source (source), so do not create one as a substitute.
- The task is the rest of the user's message. Codex has no argument substitution for skills, so read the task from the message text (inference: none is documented and the parser has none).
- `$dev-orchestrator <task>` works in `codex exec` (observed, CLI 0.170.0). The agent then reads `SKILL.md` and the reference files itself with shell commands, so the skill body is not preloaded in full.

## Asking the user

Choose the delivery method before asking. A listed tool alone does not tell you whether someone can answer.

**Interactive sessions**

- Use `request_user_input` in Plan mode. It takes one to three questions with `id`, `header`, `question` and `options` (each option has a `label` and `description`). Other modes reject it, and only the root thread can call it (source).
- When that tool is unavailable and the host supports `request_user_input_async`, use the async tool for every question. Include `title` and `options` for each question. Put "(Recommended)" in the first option itself so it appears in the choice list. The Orca tool description says the reply arrives separately. Wait for that reply before acting. An acknowledgement only means the call was accepted.
- Use the core Questions rules, including naming unavailable modes and the reason in the question text. If neither tool can take an answer, use the numbered format below.

Observed in Orca on 2026-12-19: the user confirmed clickable options with the recommendation first and returned a selection through the async tool. This verifies the display and reply path in that host.

**Non-interactive runs**

In `codex exec`, put the complete question in the **final reply**. A user reading only the `-o` file cannot see a dialog, earlier progress messages or options from a tool call. If a tool already returned without an answer, repeat the actual options in that file's final reply. A summary such as "awaiting your choice" leaves the user unable to answer by number.

End the turn with this format for each decision, adapted to the task. Include the waiting progress line for the current stage. For example, at stage 8:

> [■■■■■■■■□□] 8/10 Improvements: waiting for your choice
>
> Should I include the separate validation fix?
> 1. Finish without extras (Recommended) — keep the requested change focused.
> 2. Add validation and tests — reject inputs that were previously accepted.

Wait for an explicit answer. The user can reply with `codex exec resume <SESSION_ID> "<answer>"` or `codex exec resume --last "<answer>"`.

Evidence: source says `request_user_input` is rejected in exec mode. On CLI 0.170.0, `request_user_input_async` returned `{"accepted":true}` without an answer. The JSON stream showed the choices while the final file sometimes omitted them. Plain numbered text in the final reply survived in `-o`.

## Execution modes

Check your tool list in this session before presenting the modes in stage 3.

### Agent Team

Codex has no agent team: no persistent teammates, no shared task list and no team tools. Present Agent Team as unavailable, for example "unavailable here: Codex has no team tools". Do not present subagents, V2 messaging or `/subagents` thread switching as a team. If the user still asks for Agent Team, explain this and ask them to choose Subagents or Single Agent.

### Subagents

Available when your tool list contains `spawn_agent`. If it does not, subagents are off in this session (for example `agents.enabled = false`), so mark the mode unavailable.

Two tool sets exist. Use the one you have.

| Action | V1 (default in source) | V2 (feature `multi_agent_v2`, off by default in source) |
| --- | --- | --- |
| Start a worker | `spawn_agent` with `message` (or `items`), optional `agent_type`, `fork_context`, `model`, `reasoning_effort` | `spawn_agent` with required `task_name` and `message`, optional `agent_type`, `fork_turns`, `model`, `reasoning_effort` |
| Send more input | `send_input` with `target`, `message`, optional `interrupt` | `send_message` (delivers, does not start a turn) or `followup_task` (starts a turn if the worker is idle), both with `target` and `message` |
| Wait for results | `wait_agent` | `wait_agent` |
| Inspect | none | `list_agents` |
| Stop | `close_agent` with `target`; `resume_agent` with `id` reopens one | `interrupt_agent` or `close_agent` with `target` |

Tool names and parameters above are from source; the docs name the V1 tools in the config reference. The live `codex exec` sessions on CLI 0.170.0 exposed the V2 set: `spawn_agent` with `task_name` and `fork_turns`, `send_message`, and `wait_agent` with `timeout_ms` (observed). So V2 can be on even though the source default is off; use whichever set your tool list shows.

- `agent_type` selects a built-in role (`default`, `worker`, `explorer`) or a custom agent by its `name`. A custom agent with a built-in name replaces the built-in.
- Context forking (source): V1 `fork_context: true` copies the current thread history into the worker; omitted or false starts it with only your message. V2 `fork_turns` defaults to `all`; `none` starts without history. Send a complete brief as `message` either way, and use `fork_context: false` or `fork_turns: "none"` for reviewers so their reading stays independent.
- Concurrent threads: `agents.max_concurrent_threads_per_session` (legacy `agents.max_threads`) caps open spawned threads, not counting yours. Defaults are 6 for V1 and 4 for V2 (source). Finished workers count toward the cap until you call `close_agent` (source).
- Depth: V1 nesting is limited by `agents.max_depth`, default 1, and V2 ignores it (source). Treat this as: workers cannot spawn their own workers (inference).
- Sandbox and approvals: workers inherit the parent turn's sandbox and approval settings; a custom agent file cannot change them. In interactive CLI sessions a worker's approval request reaches the user labelled with its thread. In `codex exec`, or whenever no fresh approval can be shown, the action fails and the error returns to you.
- Workers cannot ask the user (`request_user_input` is root-only). They return questions to you.
- Model: without an override a worker uses your model and reasoning effort.
- The user can watch and switch to worker threads with `/subagents`.
- Subagents mode works in `codex exec` (observed, CLI 0.170.0): workers started with `fork_turns: "none"` began without the conversation history, and the reviewer was a different worker from the one that wrote the code or tests. `codex exec --json` does not show `spawn_agent` calls, only `collab_tool_call` items for waits; the worker threads appear in the session rollout files under the Codex home.

### Single Agent

Always available. You do the work in this thread.

## Task tracking

Use `update_plan` for the stage 4 plan and progress. It takes `plan`, a list of items each with a `step` and a `status`, and an optional `explanation`. At most one step may be `in_progress` at a time. In `codex exec --json` output, plan updates appear as `item.*` events.

## Configuration paths

| What | Project scope | User scope | Notes |
| --- | --- | --- | --- |
| Skills | `.agents/skills/<name>/SKILL.md`, scanned in every directory from the cwd up to the repo root | `~/.agents/skills/<name>/SKILL.md` | Deprecated: `~/.codex/skills` (`$CODEX_HOME/skills`). Admin: `/etc/codex/skills`. Do not create `.codex/skills`; it is scanned only per source and only in trusted projects. |
| Custom agents | `.codex/agents/<name>.toml` | `~/.codex/agents/<name>.toml` | One agent per file. |
| Command rules | `.codex/rules/*.rules` | `~/.codex/rules/*.rules` | Experimental. Restart after adding. |
| Config | `.codex/config.toml` | `~/.codex/config.toml` | Project file overrides user file. |

- Codex loads a project's `.codex/` config, hooks and rules only when the project is trusted (`projects.<path>.trust_level = "trusted"`). Assume `.codex/agents/` follows the same rule (inference). Changing trust is a global setting and needs the user's authorization.
- `.rules` files are Starlark `prefix_rule(...)` entries that decide whether a command run outside the sandbox is `allow`, `prompt` or `forbidden`. They govern command approval, not instructions; put guidance in `AGENTS.md`.
- A custom agent file requires `name`, `description` and `developer_instructions`. Optional: `model`, `model_reasoning_effort`, `model_reasoning_summary`, `model_verbosity`. `sandbox_mode`, `approval_policy`, `model_provider` and `mcp_servers` in the file are ignored. The `name` field, not the filename, identifies the agent.

```toml
name = "reviewer"
description = "Read-only reviewer for correctness, security and missing tests."
developer_instructions = """
Do not edit files.
Report each finding with a file location and a concrete failure scenario.
"""
```

- Stage 5 creates only what the selected workflow will use. A complete `spawn_agent` brief usually needs no agent file. Create one only when the role will be reused, and remember that instructions cannot make a worker read-only; the sandbox comes from the parent.
- Codex detects new and changed skills automatically; if one does not appear, the user must restart Codex. Restart is needed after `config.toml` changes.

## Instruction files

- Global: `~/.codex/AGENTS.override.md` if present, otherwise `~/.codex/AGENTS.md`; only the first non-empty one is used. `CODEX_HOME` changes the folder.
- Project: Codex walks from the project root (usually the git root) down to the cwd. In each directory it uses at most one file, checking `AGENTS.override.md`, then `AGENTS.md`, then names in `project_doc_fallback_filenames`. Files are joined root first, so files nearer the cwd take precedence. Empty files are skipped.
- `AGENTS.override.md` replaces `AGENTS.md` in its directory. Do not create one in stage 9; update `AGENTS.md`.
- Size: loading stops once the combined size reaches `project_doc_max_bytes`, default 32 KiB. Keep the files short or split guidance into nested directories.
- Discovery runs once per session, so stage 9 edits take effect in the next session, not this one.
- Codex does not read `CLAUDE.md` or `GEMINI.md` unless they are listed in `project_doc_fallback_filenames`, and fallback names are used only where `AGENTS.md` is missing.
- In a multi-harness project, keep `AGENTS.md` as the shared source of instructions, since Codex reads it natively, and point the other harnesses' instruction files at it with their own reference mechanism instead of copying its content.

## Not verified

- Which skill wins when the same name exists in several scopes. The docs say both are kept and shown.
- Whether `request_user_input` appears in the tool list outside Plan mode, or only fails when called.
- How other interactive hosts display `request_user_input_async`, and whether `request_user_input` is ever rejected in `codex exec` as the source says; in the observed exec runs the agent called the async tool instead.
- Whether new custom agent files are picked up without a restart.
- Whether untrusted projects also skip `.codex/agents/`.
- The exact meaning of `agents.max_depth = 1`, and the V1 tools and the V2 tools other than `spawn_agent`, `send_message` and `wait_agent`, which were read from source and not exercised.

Observed on CLI 0.170.0 (2026-12-19), no longer open: a `codex exec` turn with a `$dev-orchestrator` mention loads the skill, as described under Invocation; and Subagents mode in a live run, with the V2 tool set, as described under Subagents.

Sources: learn.chatgpt.com/docs pages build-skills, custom-prompts, cli/slash-commands, agent-configuration/subagents, agent-configuration/agents-md, agent-configuration/rules, config-file/config-basic, config-file/config-reference, non-interactive-mode.
