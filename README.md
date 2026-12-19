# dev-orchestrator

`dev-orchestrator` is an Agent Skill that manages one development task from request to verified result. It reads the project, asks you only what it cannot find out itself, lets you choose how the work is split between agents, then plans, implements, verifies, reviews and reports. It is for developers who use Claude Code, OpenAI Codex or Google Antigravity and want a whole task handled end to end, not a quick edit.

## How it works

The skill runs ten stages:

1. Understand the task: read the request, the project instructions, the relevant code and tests, and any uncommitted work.
2. Clarify what only you can decide.
3. Let you choose the execution mode.
4. Plan the work.
5. Prepare harness configuration, only when the chosen workflow needs it.
6. Implement.
7. Verify and review.
8. Offer optional improvements, once.
9. Update project instruction files.
10. Report what was done and what each check showed.

Every stage scales to the task. A one-line fix passes through each stage in a sentence or two. A large feature gets a written plan and real coordination.

At the start of each stage the coordinator sends a short progress line as a message of its own, before that stage's work, so you can see where the task stands while it runs. The number of filled cells is the stage number:

```text
[■■■□□□□□□□] 3/10 Choose mode: waiting for your choice
```

Stages 6 and 7 use a quality bar in [`references/quality.md`](skills/dev-orchestrator/references/quality.md): it is read before implementing and used again as the review checklist. It covers code and comments, complete behavior with mock data only when you agreed to it, the interface, loading, empty, error and failure states, validation, permissions and secrets, and verification, and only the parts that fit the task apply.

The skill stops and asks you at three points only:

- Stage 2: a requirement is unclear, and the answer is not in the project files.
- Stage 3: which execution mode to use, for anything larger than a small task. A read-only task (a question, an investigation, a review that changes no files) or one small self-contained change such as a one-line fix uses Single Agent without asking, and the progress line says so: `3/10 Choose mode: Single Agent, small task (tell me if you want another mode)`. A mode you name always wins.
- Stage 8: which optional improvements, if any, to implement.

It asks its questions through the harness's question tool, so you can click an answer; where there is no such tool, or nobody can answer in that turn, it asks in numbered text and you reply with a number.

It answers in the language you write in, and keeps technical terms, commands and code identifiers in English.

## Compatibility

Single Agent mode is available in every harness. The other modes depend on the harness and the session.

| Harness | How to invoke | Agent Team | Subagents | Project install path | User install path |
| --- | --- | --- | --- | --- | --- |
| Claude Code | `/dev-orchestrator <task>` | Experimental and off by default. Needs `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`. Interactive sessions only. | When the `Agent` tool is available. | `.claude/skills/dev-orchestrator/` | `~/.claude/skills/dev-orchestrator/` |
| Codex CLI | `$dev-orchestrator <task>`, or pick it from the `/skills` picker. `/dev-orchestrator` is not supported. | Not available. Codex has no agent team. | When the `spawn_agent` tool is available. | `.agents/skills/dev-orchestrator/` | `~/.agents/skills/dev-orchestrator/` |
| Antigravity | App and CLI: `/dev-orchestrator <task>`. Standalone IDE: name the skill in your prompt. | The skill cannot start a team. You start one yourself with `/swarm`. | When the `invoke_subagent` tool is available. Documented for the App, CLI and IDE extensions. | `.agents/skills/dev-orchestrator/` | `~/.gemini/config/skills/dev-orchestrator/` |

All three harnesses can also load the skill automatically when your request matches its description.

Clickable answers to the skill's questions:

- Claude Code: yes, through `AskUserQuestion`, in interactive sessions.
- Codex CLI: only in Plan mode, through `request_user_input`; otherwise numbered text.
- Antigravity: through `ask_question` when the session has it; not verified with a person answering.

## Install

### With the install script (from a clone)

```sh
git clone https://github.com/SokpisethNhoeun/dev-orchestrator.git
cd /path/to/your/project

# One harness, project scope (the default scope, current directory)
/path/to/dev-orchestrator/scripts/install.sh --harness claude

# Another project directory
/path/to/dev-orchestrator/scripts/install.sh --harness codex --project-dir ~/code/my-app

# All three harnesses
/path/to/dev-orchestrator/scripts/install.sh --all

# User scope, available in all your projects
/path/to/dev-orchestrator/scripts/install.sh --harness claude,antigravity --scope user

# Show what would happen, change nothing
/path/to/dev-orchestrator/scripts/install.sh --all --dry-run

# Replace an existing install, for example after an update
/path/to/dev-orchestrator/scripts/install.sh --harness claude --force

# Remove the skill
/path/to/dev-orchestrator/scripts/install.sh --harness claude --uninstall
```

`--harness` accepts `claude`, `codex`, `antigravity` or `all`. Repeat it or separate names with commas. Run `scripts/install.sh --help` for every option.

An existing install is skipped unless you pass `--force`. Exit status: `0` success, `1` a target was skipped or failed, `2` invalid usage.

### Without cloning

```sh
curl -fsSL https://raw.githubusercontent.com/SokpisethNhoeun/dev-orchestrator/main/scripts/install.sh | bash -s -- --harness claude
```

Run it from your project directory. Pass any other option after `--`. When the script runs outside a clone, it needs `git` to download the skill. It uses the branch or tag in `DEV_ORCHESTRATOR_REF` if you set it, otherwise the default branch.

### With a generic skill installer

Two third-party installers were tested against this repository on 2026-12-19. Both are independent tools that can change without notice.

```sh
# GitHub CLI 2.90 or newer (preview feature). Use --agent claude-code, codex or antigravity-cli.
gh skill install SokpisethNhoeun/dev-orchestrator dev-orchestrator --agent claude-code

# The skills CLI from npm
npx skills add SokpisethNhoeun/dev-orchestrator --skill dev-orchestrator
```

What was observed, with GitHub CLI 2.104.0 and the current `skills` package:

- `gh skill install` wrote `.claude/skills/dev-orchestrator/` for `claude-code` and `.agents/skills/dev-orchestrator/` for `codex`, and treated `antigravity-cli` as the same `.agents/skills/` folder. It adds a `metadata` block with the source repository to the `SKILL.md` frontmatter.
- `npx skills add` wrote `.agents/skills/dev-orchestrator/` and made `.claude/skills/dev-orchestrator` a symlink to it.

Only the installation was tested. Loading the skill from a symlinked folder in Claude Code was not tested.

### Manual copy

Copy the folder `skills/dev-orchestrator/` so that it becomes the destination folder below:

| Harness | Project scope | User scope |
| --- | --- | --- |
| Claude Code | `<project>/.claude/skills/dev-orchestrator/` | `~/.claude/skills/dev-orchestrator/` |
| Codex | `<project>/.agents/skills/dev-orchestrator/` | `~/.agents/skills/dev-orchestrator/` |
| Antigravity | `<project>/.agents/skills/dev-orchestrator/` | `~/.gemini/config/skills/dev-orchestrator/` |

For example, for Claude Code at project scope:

```sh
mkdir -p .claude/skills
cp -R /path/to/dev-orchestrator/skills/dev-orchestrator .claude/skills/
```

Notes:

- Codex and Antigravity share `.agents/skills/` at project scope. One copy serves both.
- The Antigravity App and CLI also read `~/.agents/skills/`, so a Codex user install is visible there too.
- When `CLAUDE_CONFIG_DIR` is set, the script installs the Claude Code user skill under `$CLAUDE_CONFIG_DIR/skills/`. The Claude Code docs do not say that skills move with that variable. This path is an inference.
- The script only creates, replaces or removes the `dev-orchestrator` skill folder. It never touches settings or instruction files.
- Claude Code picks up a new skill in the running session. If it does not appear, run `/reload-skills`. Codex detects new skills automatically. If one does not appear, restart Codex.

## Usage

Give the task in the same message as the invocation.

Claude Code:

```text
/dev-orchestrator Add CSV export to the orders page. Only admins may export.
```

Codex CLI:

```text
$dev-orchestrator Fix the failing date parsing test in src/utils/dates.ts
```

Antigravity App or CLI:

```text
/dev-orchestrator Investigate why the search endpoint is slow and propose a fix
```

Antigravity standalone IDE:

```text
Use the dev-orchestrator skill to add CSV export to the orders page.
```

If you name the execution mode in the task, the skill uses it and does not ask:

```text
/dev-orchestrator Use Subagents. Split the payment module into smaller files and keep all tests passing.
```

If you invoke the skill without a task, it asks what you want to build, fix, investigate, refactor or review, and waits for your answer.

### Non-interactive runs

When nobody can answer, the skill does not choose for you. It ends the turn with its question as plain numbered text and does no work that depends on the answer. You answer by resuming the session.

- Claude Code: this applies to `claude -p` and Agent SDK runs without a permission host, and to `--permission-mode dontAsk`, `--permission-prompts none` or the `permissions.denyInsteadOfPrompting` setting. In `claude -p` the prompt must start with `/dev-orchestrator`.
- Codex: in `codex exec`, answer with `codex exec resume <SESSION_ID> "<answer>"` or `codex exec resume --last "<answer>"`.
- Antigravity: in `agy -p`, answer with `agy -p --continue "<answer>"` or `agy -p --conversation <id> "<answer>"`. The JSON output carries `conversation_id`.

To avoid the mode question in a script, name the mode in the task.

In an interactive Codex session, the structured question tool works only in Plan mode (`/plan`). Outside Plan mode the skill asks in plain text and you reply normally.

## Execution modes

- **Agent Team**: workers that stay through the whole task, share task state and can message each other and the coordinator. For work that needs sustained collaboration.
- **Subagents**: the coordinator hands bounded assignments to workers and integrates their results. Workers do not talk to each other. For independent pieces such as investigation, separate implementation areas or test review.
- **Single Agent**: the coordinator does the task itself. For small tasks, tightly coupled changes, or sessions without parallel execution.

In every mode the coordinator keeps talking to you, deciding requirements, integrating, verifying and reporting. Workers get a complete written brief, because they do not see your conversation. Each shared file has one active writer at a time.

For anything larger than a small task the skill asks which mode to use; small and read-only tasks run as Single Agent, and the skill says so, so you can ask for another mode. When a mode cannot run in the current session, the skill marks it as unavailable and says why. If you choose an unavailable mode, it explains the limit and asks you to pick another. It never silently replaces a team with sequential work. In Antigravity, if you choose Agent Team, it tells you to type `/swarm <task>` and ends its turn.

Enabling agent teams in Claude Code is a settings change. The skill does this only with your permission.

### Independent review

- In Agent Team and Subagents modes, a worker that did not write the code reviews it. The reviewer returns two verdicts, each with findings: the change does what was asked (nothing missing, nothing unrequested), and the code is sound. A report without both verdicts is sent back.
- Must-fix findings are fixed, checks are rerun, and the fix is reviewed again. After three fix rounds that still fail, the skill stops and brings the open findings to you.
- In Single Agent mode the skill reviews its own work and says so in the report.

Each check is reported as passed, failed, skipped (with the reason) or could not run (with the exact limitation).

## What it changes in your project

- **Application code** for the task. It follows your project's patterns and adds no unrelated features, refactors or dependencies. It checks for uncommitted work first and does not revert, reformat or overwrite work it did not make.
- **Harness configuration** (for example a custom agent file or a rule) only when the chosen workflow will use it. Most tasks need none. It merges into existing files instead of overwriting them, and changes global settings or permissions only with your permission.
- **Instruction files** (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, rule files) at the end, after verification. It records only verified, durable information such as commands it ran, conventions and constraints. It keeps your own content. If nothing durable came out of the task, it leaves the files unchanged and says so.

It commits, pushes or deploys only when you asked for that. The final report keeps implemented, verified and deployed as separate states.

## Verification status

Harness behaviour was verified against official documentation on 2026-12-19, and by live non-interactive runs the same day:

- Claude Code: documentation for version 2.1.352, and live `claude -p` runs on 2.1.352.
- Codex: documentation and source code (CLI 0.170.0 installed locally, 0.179.0 latest), and live `codex exec` runs on CLI 0.170.0, including Subagents runs. Claims taken from source are marked "(source)" in the harness file.
- Antigravity: documentation for App 2.42.0, CLI 1.5.30 and IDE 2.10.0, plus `agy changelog` from CLI 1.5.27, and live `agy -p` runs on CLI 1.6.1.

Lines in the harness files marked "observed" come from the live runs: for example, `$dev-orchestrator` loads the skill in `codex exec`, `/dev-orchestrator` expands in `agy -p`, `AskUserQuestion` is absent from the `claude -p` tool list, `ask_question` returns "User Skipped" under `agy -p`, Subagents mode works in `codex exec` with the V2 agent tools, whose `spawn_agent` calls `codex exec --json` does not show, and `codex exec` put questions through `request_user_input_async`, which returned `{"accepted":true}` without an answer.

Not verified:

- Claude Code: whether user skills move to `$CLAUDE_CONFIG_DIR`; a documented way to detect that agent teams are enabled; the limits on questions and options in one `AskUserQuestion` call, and its result where it is listed but no one can answer; `Agent` parameter names beyond `name`, `isolation` and `run_in_background`.
- Codex: which skill wins when the same name exists in several scopes; whether `request_user_input` is listed outside Plan mode; whether new custom agents load without a restart; whether untrusted projects skip `.codex/agents/`; nesting depth, the V1 agent tools, and the V2 agent tools other than `spawn_agent`, `send_message` and `wait_agent`, which were read from source only.
- Antigravity: `/dev-orchestrator` in the standalone IDE; how an agent detects its own capabilities; `ask_question` with a person answering, and `ask_question` or `update_steps` outside `agy -p`; whether the IDE reads `~/.agents/skills/`; whether any tool lets a skill start `/swarm`, `/teamwork` or `/boost`; subagent workspace modes in the CLI and IDE.

The full lists are in the "Not verified" section of each file in `skills/dev-orchestrator/references/`.

Thirteen eval scenarios ran in seven rounds on 2026-12-19, 50 graded scenario runs in all: 33 PASS, 16 PARTIAL and 1 FAIL, and the one FAIL passed on its rerun. The latest result per scenario is 8 PASS and 5 PARTIAL of 13 on Claude Code; 10 PASS and 3 PARTIAL of 13 on Codex; and 5 PASS, 5 COULD NOT RUN and 3 NOT RUN of 13 on the Antigravity CLI, because the account's weekly Antigravity quota ran out during round 4 and scenarios 5 to 7 and 9 to 13 could not run or were not run there. Agent Team was never run; [evals/manual/agent-team.md](evals/manual/agent-team.md) describes how to test it by hand in Claude Code. The review fix loop was observed once, in Codex, when a reviewer worker found two must-fix defects in a teammate's uncommitted change and passed the fix on a second review; it was never triggered in Claude Code, which fixed the same defects itself before any reviewer saw them, and the three-round cap was never reached. The small-task rule now asks for the mode on a four-item feature in both harnesses and skips it for a one-line fix. Known limitations from the remaining PARTIAL results: in Claude Code the one-line fix ran without a stage 3 progress line, so the mode and the override hint were not shown (scenario 2); Claude Code skips the progress line for stages it works through with tool calls only (scenarios 2, 3, 11, 12); Claude Code fixed a teammate's defects itself before a reviewer ran (scenario 12); in Claude Code scenario 10 one added comment restates the code; Codex left the override hint off its small-task line (scenario 2); and Codex once did not mark a waiting turn and stepped back from 8/10 to 7/10 (scenarios 3 and 9). Codex also offers optional improvements only for a defect next to the code it changed; after the stage 8 revision it still did not offer a real input-validation gap. Progress line by harness: Codex printed correct lines in all 12 runs, complete from 1/10 to 10/10 in 9; Antigravity showed every stage it reached correctly, but no run reached stage 10 before the quota; Claude Code numbered its lines correctly in all 8 runs but showed every stage in only 2; no worker output contained one. Clickable questions were not exercised by the eval runs, because every run was non-interactive and the question tools are absent or report the question as skipped there. Details, evidence and limitations are in [evals/RESULTS.md](evals/RESULTS.md).

## Repository layout

```text
skills/dev-orchestrator/   The skill: SKILL.md (the workflow) and references/
                           (quality bar, delegation guide, one file per harness)
scripts/                   install.sh (installer) and validate.sh (skill checks)
tests/                     Tests for the installer and validator; run.sh runs them all
evals/                     Scenario evaluations: fixtures, uncommitted-work overlays,
                           runners, results, and a manual Agent Team guide (manual/)
.github/workflows/         CI: validation, tests and ShellCheck on every push and pull request
```

## Contributing

Run the checks before you open a pull request:

```sh
scripts/validate.sh
tests/run.sh
```

`scripts/validate.sh` checks the skill's frontmatter, file references and harness file headings. `tests/run.sh` runs the installer and validator tests in temporary directories. CI runs both, plus `shellcheck scripts/*.sh tests/*.sh`.

A change to the skill must keep three rules:

1. `SKILL.md` frontmatter holds only keys allowed by the Agent Skills standard: `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`.
2. Every harness file in `skills/dev-orchestrator/references/` keeps the same section headings: Invocation, Asking the user, Execution modes, Task tracking, Configuration paths, Instruction files, Not verified.
3. Harness facts come from official documentation or the installed CLI. Inferences and source-only claims are marked as such, and anything not confirmed is listed under "Not verified".

## License

MIT. See [LICENSE](LICENSE).
