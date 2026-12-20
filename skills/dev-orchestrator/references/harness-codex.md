# Codex

Verified against Codex documentation and source (CLI 0.170.0 locally, 0.179.0 latest) on 2026-12-19, and by live `codex exec` runs on CLI 0.170.0 on 2026-12-19, including Single Agent and Subagents runs. Orca interactive choices checked with a user on 2026-12-19. Rechecked on 2026-12-20: the skill list and implicit selection against the build-skills page (latest CLI still 0.179.0), and progress updates against the Codex prompting guide (developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide), which found nothing to change; everything else stands from the 2026-12-19 check.
When this file and the current session disagree, trust what the session shows: your tool list, tool descriptions and tool errors.

Claims marked "(source)" come from the openai/codex source code, not the documentation. Claims marked "(inference)" are conclusions drawn from documented or source facts and were not observed directly. Claims marked "(observed)" come from those live runs.

## Invocation

- The user invokes the skill by mentioning it: `$dev-orchestrator <task>`. They can also pick it from the `/skills` picker, which inserts the skill so their next message follows it.
- Codex may also select the skill implicitly when the request matches it, unless `agents/openai.yaml` sets `policy.allow_implicit_invocation: false`. From CLI 0.176.0 the model's initial skill list holds only names and locations, so implicit selection rests on the name `dev-orchestrator` unless `omit_skill_descriptions = false` is set under `[features]` (documented for 0.176.0 and later, not observed on the installed 0.170.0).
- `/dev-orchestrator` is not available in the Codex CLI. The CLI slash menu holds only built-in commands (source). Custom prompts (`~/.codex/prompts/`, `/prompts:<name>`) are deprecated in the docs and are not supported by current CLI source (source), so do not create one as a substitute.
- The task is the rest of the user's message. Codex has no argument substitution for skills, so read the task from the message text (inference: none is documented and the parser has none).
- `$dev-orchestrator <task>` works in `codex exec` (observed, CLI 0.170.0). The agent then reads `SKILL.md` and the reference files itself with shell commands, so the skill body is not preloaded in full.

## Asking the user

**Interactive sessions**

Use `request_user_input` in Plan mode. It takes one to three questions with `id`, `header`, `question` and `options` (each with `label` and `description`). Other modes reject it, and only the root thread can call it (source).

If unavailable, use `request_user_input_async` when the host can deliver an answer. Supply `title` and `options` with the recommendation first. In Orca a user confirmed clickable options and returned a selection separately from the tool acknowledgement (observed 2026-12-19). Wait for that selection.

**Non-interactive runs**

In `codex exec` nobody can answer a dialog. Use the core numbered fallback directly. Only the final message reaches `-o`. End that message with the exact menu, even after an unanswered tool call. The extras offer comes at the end of the stage 10 report, after everything else in it. Example:

> [■■■■■■■■■■] 10/10 Report
>
> (the report)
>
> Should I include the separate validation fix? No reply also finishes without extras.
> 1. Finish without extras (Recommended) — keep the requested change focused.
> 2. Add validation and tests — reject inputs that were previously accepted.

A stage 2 or 3 question ends the turn and waits for an explicit answer. The extras offer does not wait: the requested work is already verified and reported, so the line stays `10/10 Report`. The user can reply to either with `codex exec resume <SESSION_ID> "<answer>"` or `codex exec resume --last "<answer>"`.

Evidence: source says `request_user_input` is rejected in exec mode. On CLI 0.170.0, `request_user_input_async` returned `{"accepted":true}` without an answer. The JSON stream showed the choices while the final file sometimes omitted them. Plain numbered text in the final reply survived in `-o`.

## Execution modes

Check your tool list in this session before presenting the modes in stage 3.

### Agent Team

Codex has no agent team: no persistent teammates, no shared task list and no team tools. Present Agent Team as unavailable, for example "unavailable here: Codex has no team tools". Do not present subagents, V2 messaging or `/subagents` thread switching as a team. If the user explicitly requests Agent Team, explain the limit. Offer only available alternatives and include pausing if only Single Agent is available.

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

## Not verified

- Whether `request_user_input` appears in the tool list outside Plan mode, or only fails when called.
- How other interactive hosts display `request_user_input_async`, and whether `request_user_input` is ever rejected in `codex exec` as the source says; in the observed exec runs the agent called the async tool instead.
- The exact meaning of `agents.max_depth = 1`, and the V1 tools and the V2 tools other than `spawn_agent`, `send_message` and `wait_agent`, which were read from source and not exercised.
- The name-only initial skill list from CLI 0.176.0, described under Invocation. It is documented on learn.chatgpt.com/docs/build-skills but was not observed, because the installed CLI is 0.170.0.

Observed on CLI 0.170.0 (2026-12-19), no longer open: a `codex exec` turn with a `$dev-orchestrator` mention loads the skill, as described under Invocation; and Subagents mode in a live run, with the V2 tool set, as described under Subagents.

Sources: learn.chatgpt.com/docs pages build-skills, custom-prompts, cli/slash-commands, agent-configuration/subagents, agent-configuration/agents-md, agent-configuration/rules, config-file/config-basic, config-file/config-reference, non-interactive-mode.
