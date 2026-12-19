# Claude Code

Verified against Claude Code 2.1.352 documentation on 2026-12-19, and by live `claude -p` runs on 2.1.352 on 2026-12-19. Lines marked "observed" come from those runs. When the current session shows something different (a tool is missing, a parameter has another name, a mode is refused), trust the session over this file.

## Invocation

- The user runs `/dev-orchestrator <task description>`. The command name comes from the skill directory `dev-orchestrator`. In a `claude -p` run the prompt must start with `/dev-orchestrator`.
- SKILL.md has no `$ARGUMENTS` placeholder, so Claude Code appends the task text to the end of the skill content as `ARGUMENTS: <task description>`. Treat that line as the task. If it is missing or empty, the user gave no task.
- Claude can also load the skill on its own through the `Skill` tool when a request matches the description. The task is then the user's message that triggered it.
- Files under `references/` are not loaded with the skill. Open them with the Read tool from the skill directory (the folder that contains SKILL.md) when the core tells you to.
- With `claude --bare`, skill auto-discovery is off, but `/dev-orchestrator` still resolves when typed.

## Asking the user

- `AskUserQuestion` is the tool for every question (stages 2, 3, 8 and any other) when it is in your tool list. It shows clickable options and always adds an `Other` row for free text. Follow the core "Questions" rules: two to four options, the recommended one first and marked, short labels with the explanation in the description.
- For stage 3, offer only the modes this session can run as options, and name each unavailable mode and its reason in the question text.
- For stage 8, use the tool's multi-select if the schema offers it, and include an option to finish without extras. Read parameter names and limits from the tool schema.
- No one can answer in these cases: a `claude -p` or Agent SDK run without a permission host, `--permission-mode dontAsk`, `--permission-prompts none`, or the `permissions.denyInsteadOfPrompting` setting. In those runs `AskUserQuestion` is denied or removed; in `claude -p` runs it was absent from the tool list (observed, 2.1.352). Do not call it; end the turn with the question as plain text, with numbered options, and do no work that depends on the answer.

## Execution modes

### Single Agent

- Always available. You do the work with your own tools.

### Subagents

- Available when the `Agent` tool is in your tool list. (`Task` is an older alias of the same tool in settings and agent files.) Observed in `claude -p` on 2.1.352: the stream's init event lists the tool as `Task`, the calls are named `Agent`, and subagents started this way ran and returned results.
- Start a worker with one `Agent` call per assignment. Put the full worker brief from `delegation.md` in the task prompt. Choose a built-in type (such as `Explore` for read-only investigation, or `general-purpose`) or a custom agent by its `name`. Read the exact parameter names from your tool schema.
- If agent teams are enabled in this session, an `Agent` call that carries a `name` launches a teammate instead of a subagent. In Subagents mode, do not pass `name` unless you intend that.
- Context: a subagent starts with a fresh context window. It does not see this conversation, the skills you invoked or the files you read. It does load the CLAUDE.md and AGENTS.md hierarchy and a git status snapshot. The built-in Explore and Plan agents skip CLAUDE.md, so restate any project rule they must follow in the brief.
- Background: by default a subagent spawned from the main conversation starts in the background and its result arrives later as a message. In `claude -p` you can wait for it. In an interactive terminal with fork mode on (the default) you cannot wait for a non-fork subagent, so keep working on independent items and integrate each result when it arrives.
- Parallelism: issue several `Agent` calls in one turn for independent assignments. At least 20 can run at once.
- Nesting: a subagent can spawn its own subagents, up to three layers below the main conversation (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`, where `1` turns nesting off). Assign nested delegation explicitly in the brief, or leave `Agent` out of a custom agent's `tools` to prevent it.
- Worktree isolation: `isolation: worktree` (in a custom agent's frontmatter, or on the call) runs the worker in a temporary git worktree. That worktree branches from the default branch, not from the current `HEAD`, so it lacks uncommitted changes and unmerged commits on the current branch. Gitignored files are absent unless listed in `.worktreeinclude`. Use it only when the worker does not need that state, and name who merges the result.
- A fork is a subagent that inherits the full conversation. Prefer ordinary subagents with a brief, so each worker's input is explicit.
- Permission prompts from background subagents appear in the main session. To continue a finished subagent, use `SendMessage` with its agent ID or name.

### Agent Team

- Experimental and off by default. It exists only when `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` is set in the environment or in a settings file `env` block.
- Interactive sessions only. In `claude -p` and Agent SDK runs, Claude Code never spawns teammates, so mark Agent Team unavailable there.
- Availability check (inference, not documented): the session is interactive, `Agent` and `SendMessage` are in your tool list, and `printenv CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` in Bash prints `1`. There is no dedicated team tool to look for. If you cannot confirm all three, mark the mode unavailable and say why.
- Enabling it is a settings change. Do it only with the user's authorization, and never silently.
- Teammates run inside your terminal by default. Split panes need tmux or iTerm2 and the `teammateMode` setting; you do not need them to run the mode.
- Start a teammate with an `Agent` call that carries a `name` and does not pass `isolation` and is not a fork. Give each teammate a predictable name and the full brief as its prompt. Teammates load CLAUDE.md, MCP servers and skills, but not this conversation.
- The session has one implicit team and you are its lead for the whole session. Message a teammate with `SendMessage` by name, one recipient per message. A teammate notifies you with its final answer when it goes idle.
- The shared task list works only when the session has the Task tools (see Task tracking). Without them, teammates coordinate by messages only.
- Limits: teammates cannot spawn teammates; you cannot hand off leadership; teammates start with your permission mode and their permission prompts appear in your session; task status can lag, so confirm completion from the files and checks; an in-process teammate's own subagents run in the foreground; after the session exits and resumes, in-process teammates are stopped and must be spawned again.

## Task tracking

- Tools: `TaskCreate`, `TaskGet`, `TaskList`, `TaskUpdate`. With `CLAUDE_CODE_ENABLE_TASKS=0` the session has the older `TodoWrite` instead.
- They are present by default only on Opus 4.7, Sonnet 4.6, Haiku 4.5 and earlier models, and in background and cloud sessions. On newer or unrecognized models they are absent unless the session was started with `CLAUDE_CODE_ENABLE_TODO_TOOLS=1` or names them in `--allowedTools` or `--tools`.
- A subagent has them only when your session has them.
- If they are absent, keep the plan and status in your messages and follow the core's Continuity rules. Do not create a tracking file just to replace them.

## Configuration paths

| Item | Project scope | User scope |
| --- | --- | --- |
| Skill | `.claude/skills/<name>/SKILL.md` | `~/.claude/skills/<name>/SKILL.md` |
| Custom subagent | `.claude/agents/<name>.md` | `~/.claude/agents/<name>.md` |
| Rules | `.claude/rules/**/*.md` | `~/.claude/rules/` (or `$CLAUDE_CONFIG_DIR/rules/` when set) |
| Instructions | `./CLAUDE.md` or `./.claude/CLAUDE.md`; personal `./CLAUDE.local.md` | `~/.claude/CLAUDE.md` (or `$CLAUDE_CONFIG_DIR/CLAUDE.md` when set) |

- Custom subagent file: YAML frontmatter, then the system prompt as the body. Required: `name` (max 256 characters, no `:`) and `description` (when to delegate to it). Useful optional fields, all camelCase: `tools`, `disallowedTools`, `model` (`sonnet`, `opus`, `haiku`, a full model ID, or `inherit`), `effort`, `isolation: worktree`, `permissionMode`, `maxTurns`, `skills`, `background`, `omitClaudeMd`.
- New or edited files in `.claude/skills/` and `.claude/agents/` are picked up in the running session. If a new skill does not appear, the user can run `/reload-skills`.
- A teammate spawned from a custom agent definition gets its `tools` and `model`, but not its `skills`.
- Rules files accept one frontmatter field, `paths`. Skills follow the Agent Skills format; fields beyond `name`, `description`, `license`, `compatibility`, `metadata` and `allowed-tools` work only in Claude Code.
- Stage 5 reminder: create only what the selected workflow will use. An inline brief in the `Agent` call usually replaces a saved agent file.

## Instruction files

- Claude Code concatenates, in order: managed `CLAUDE.md`, user `~/.claude/CLAUDE.md`, then every `CLAUDE.md` and `CLAUDE.local.md` from the top ancestor directory down to the working directory. Files in subdirectories load only when Claude reads or edits a file there.
- `@path` imports expand inside these files. Paths resolve from the importing file, up to four hops deep, and are ignored inside code spans and code blocks. Imports from outside the project need the user's one-time approval.
- Rules in `.claude/rules/` without frontmatter load at launch. A rule with `paths:` frontmatter (a YAML list of globs relative to the folder that contains `.claude`) loads only when Claude reads or edits a matching file. Put area-specific guidance there instead of in CLAUDE.md.
- AGENTS.md is read natively, but only when there is no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` in the working directory or above it. The user-level `~/.claude/CLAUDE.md` and rules do not count. Creating a project CLAUDE.md without an import therefore stops AGENTS.md from loading.
- To load both CLAUDE.md and AGENTS.md without an import, the user can set **Project instructions** to `claude-md-and-agents-md` in `/config`. That is a user setting, so prefer the import for a project.
- Keep each file under about 200 lines; imports do not reduce context cost.
- Multi-harness projects (stage 9): keep shared guidance in `AGENTS.md` only. Make `CLAUDE.md` start with the line `@AGENTS.md` and hold nothing but Claude Code specific notes below it. Claude Code does not load an AGENTS.md twice. Point `GEMINI.md` at the same source in the way the Antigravity harness file describes. Prefer the import to a symlink: the Edit and Write tools refuse to write through a symlink, and symlinks break on many Windows checkouts.
- When updating instructions, edit `AGENTS.md` for shared facts, `CLAUDE.md` for Claude-only facts, and a path-scoped rule for facts that apply to one area.

## Not verified

- Whether `~/.claude/skills/` and `~/.claude/agents/` move to `$CLAUDE_CONFIG_DIR` when that variable is set. The docs confirm only CLAUDE.md, rules, settings, history and plugins. Inference: check `$CLAUDE_CONFIG_DIR/skills` first when the variable is set.
- A documented way to detect, from inside a session, that agent teams are enabled. The check above is an inference.
- The limits on how many questions and options one `AskUserQuestion` call accepts.
- The exact result of calling `AskUserQuestion` in a session where it is listed but no one can answer. In plain `claude -p` runs the question does not arise, because the tool was absent from the tool list (observed, 2.1.352).
- `Agent` tool parameter names other than `name`, `isolation` and `run_in_background`. Read them from your tool schema.

Sources: code.claude.com/docs/en/ pages skills, sub-agents, agent-teams, tools-reference, memory, headless, permission-modes, env-vars, claude-directory; agentskills.io/specification.
