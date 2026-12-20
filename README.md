# dev-orchestrator

`dev-orchestrator` coordinates development work in Claude Code, Codex and Antigravity. Use it to review code, diagnose a problem, plan work or implement and verify a change. You decide what may change and how the work is split.

## Choose the scope

Use ordinary language with your platform’s invocation. For example:

```text
$dev-orchestrator Review only. Inspect the checkout flow and recommend fixes. Single Agent, Compact.
/dev-orchestrator Plan only. Map order export dependencies, risks and acceptance tests.
/dev-orchestrator Review and fix the pending tax calculation. Use Subagents. Detailed progress.
```

| Scope | Result |
| --- | --- |
| Review Only | Findings ordered by severity with evidence and suggested fixes |
| Investigation Only | Diagnosis, trace or reproduction and remaining uncertainties |
| Plan Only | Dependencies, risks, ownership and acceptance checks |
| Implementation | Requested changes and verification |
| Review and Fix | Original findings, scoped repairs and a fresh review |

The first three preserve your files, settings and index. They deliver recommendations directly without pausing for approval to implement extras. A broad review can still benefit from several workers. Choosing a mode never grants write access.

Standard progress always shows the start, the execution mode before any edit, and the verified outcome and report. Other stages get a line only when something happens there, such as a question or workers being dispatched. Compact keeps only the start, the mode, waits and the report. Detailed shows all ten stages with owners, check results and worker activity. The same checks apply in all styles.

## How it works

![Dev Orchestrator’s ten stages from request to report. Diamonds mark decisions about requirements and execution mode. Optional improvements are offered at the end of the report.](docs/images/workflow.svg)

<details>
<summary>Read the ten stages as text</summary>

1. Understand the task: read the request, the project instructions, the relevant code and tests, and any uncommitted work.
2. Clarify what only you can decide.
3. Resolve the execution mode from your choice, task size and available tools.
4. Plan the work.
5. Prepare harness configuration, only when the chosen workflow needs it.
6. Analyze the subject or implement authorized changes.
7. Verify and review.
8. Look for optional improvements. Nothing stops here; they are offered with the report.
9. Update project instructions only within editable scope.
10. Report what was done and what each check showed. For editable tasks, end with a single offer of optional work.

</details>

For substantial work, each acceptance criterion gets an identifier, an owner and a verification result. The coordinator checks affected callers, existing failures and recovery options. A one-line permission or data change can still need a high-risk review.

The coordinator sizes the task at stage 1. A small task, such as a local fix with at most its test or read-only work on one area, with nothing left open and low risk, runs on `SKILL.md` and the quality bar. It turns to the full process for the improvement pass when its change accepts input or writes records or it found more than one thing worth offering, and for everything once it turns out to hold an open decision or to reach further than it looked. Every other task also reads [`references/full-process.md`](skills/dev-orchestrator/references/full-process.md) and the reference for its harness before going further. The full process holds how questions are asked, the mode choice, delegation, independent review, the improvement pass and the full report.

The [reference guides](skills/dev-orchestrator/references/) cover the full process, architecture, risk, UI, backend, security, verification, recovery, deployment and handoffs, plus a reference and a setup guide for each harness. The setup guide is read only when the task creates harness configuration or edits instruction files. The coordinator reads the guides relevant to the work. Standard progress looks like this:

```text
[■■■□□□□□□□] 3/10 Choose mode: waiting for your choice
```

Stages 6 and 7 use a quality bar in [`references/quality.md`](skills/dev-orchestrator/references/quality.md): it is read before implementing and used again as the review checklist. It covers code and comments, complete behavior with mock data only when you agreed to it, the interface, loading, empty, error and failure states, validation, permissions and secrets, and verification, and only the parts that fit the task apply.

The three routine decisions are below. A blocked operation, unavailable reviewer or explicit checkpoint can also require input.

- Stage 2: the request leaves a point open that the project files do not settle. The coordinator asks when the point changes behavior you would see, saved data, a public contract, permissions or money. It decides smaller points itself and lists them under “Assumptions” in the report, each with the alternative, so you can overrule them. It does not fill a gap with a detail it has not read or run.
- Stage 3 resolves the execution mode. A bounded low-risk task defaults to Single Agent. A local bug fix and its regression test count as one task, even if a related defect is discovered. A feature, broad review, elevated risk or clarification prompts for a mode when several are available. The mode question arrives in the same message as the stage 2 questions, so you answer once.
- The final report of editable work can offer up to five candidates labeled E1–E5, found at stage 8. A small task that skips the full improvement pass offers at most the one thing it noticed, as E1 with two answers: apply it or finish without extras. A separate menu has two to four options, including finishing without extras. With multiple candidates you can give specific IDs. Choosing “custom” alone authorizes no changes. The offer comes after the report and does not hold it back: the requested work is already done and verified, so no reply simply finishes without extras.

Each question has one recommended answer, listed first and marked “(Recommended)”. Click an option when the session supports it. The coordinator waits for your selection, except after the closing offer of extras, where the task is already complete. When nobody can answer through a tool, the final reply should include numbered options. Independent questions can appear together, with separate answers such as `A1 B2`, and replying `ok` accepts every recommended answer. Follow-ups wait until the earlier choice makes them relevant.

A task that is not small runs the full improvement pass, and so does a small task whose change accepts input or writes records, or that turned up more than one thing worth offering. Any other small task tries a wrong type, a missing value and a boundary on the code it changed. On a task that is not small, the coordinator summarizes three checks before suggesting extras, covering input effects, failure paths and test coverage, and user workflow and scope. It explains what it set aside. Related defects outside the request need your approval. Selecting both an extra and “finish without extras” pauses the work for clarification.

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
- Codex uses `request_user_input` in Plan mode. In Orca, a user confirmed that `request_user_input_async` displayed clickable choices with the recommendation first and returned their selection.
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

During an upgrade the installer checks a staged copy alongside the target before moving the old installation. If publication fails it tries to restore the previous copy. If restoration fails it prints the recovery path. Each destination is handled separately. Avoid concurrent installers for the same target.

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
- The script uses temporary sibling directories when installing and replaces only the selected skill. It never touches settings or instruction files.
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

An explicit, available execution mode skips the mode question. If your requested mode is unavailable, the coordinator waits for your choice before proceeding.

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

In Codex, `request_user_input` requires Plan mode (`/plan`). An interactive host can also provide an asynchronous question tool. In `codex exec`, an accepted tool call does not mean a person answered.

## Execution modes

- **Agent Team**: workers that stay through the whole task, share task state and can message each other and the coordinator. For work that needs sustained collaboration.
- **Subagents**: the coordinator hands bounded assignments to workers and integrates their results. Workers do not talk to each other. For independent pieces such as investigation, separate implementation areas or test review.
- **Single Agent**: the coordinator does the task itself. For small tasks, tightly coupled changes, or sessions without parallel execution.

In every mode the coordinator keeps talking to you, deciding requirements, integrating, verifying and reporting. Workers get a complete brief regardless of whether the host shares conversation history. Each shared file has one active writer at a time.

If only Single Agent can run and you did not specify a different mode, the coordinator announces it and proceeds. If your choice is unavailable, the coordinator explains why and waits for an alternative. You can pause for a compatible session. Antigravity users start a team separately with `/swarm <task>`.

Enabling agent teams in Claude Code is a settings change. The skill does this only with your permission.

### Independent review

- In Agent Team and Subagents modes, a worker that did not write the code reviews it. The reviewer returns two verdicts, each with findings: the change does what was asked (nothing missing, nothing unrequested), and the code is sound. Both verdicts are required. Optional findings can accompany a pass. Missing essential evidence leaves the result unverified.
- When you ask for review and fixes to existing work in either delegated mode, the reviewer sees the original change before edits. The coordinator leaves the files untouched while the reviewer works.
- The reviewer identifies the base revision and the content examined, including relevant untracked files. The coordinator rechecks the content before accepting a verdict. Edits in place invalidate the affected review even if the commit stayed the same.
- Each confirmed finding cites the exact code and location or identifies a missing requirement. Blocking findings must affect requirements, existing behavior, data integrity, security or permissions. Other findings go to the improvements stage.
- Must-fix findings are fixed, checks are rerun, and the fix is reviewed again. After three fix rounds that still fail, the skill stops and brings the open findings to you.
- In Single Agent mode the skill reviews its own work and says so in the report.

Each check is reported as passed, failed, skipped (with the reason) or could not run (with the exact limitation).

## What it changes in your project

- **Application code** for the task. It follows your project's patterns and adds no unrelated features, refactors or dependencies. It checks for uncommitted work first and does not revert, reformat or overwrite work it did not make.
- **Harness configuration** (for example a custom agent file or a rule) only when the chosen workflow will use it. Most tasks need none. It merges into existing files instead of overwriting them, and changes global settings or permissions only with your permission.
- **Instruction files** (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, rule files) at the end, after verification. It records only verified, durable information such as commands it ran, conventions and constraints. It keeps your own content. If nothing durable came out of the task, it leaves the files unchanged and says so. A small task that added or changed a command or convention future work needs follows the same stage, including in a project with no instruction file yet. Any other small task leaves them alone and says so.

Commit, push, merge and deployment each require authorization. Reports distinguish implementation, tests, review, merge, deployment and live verification.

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

The full lists are in the "Not verified" section of each harness and setup file in `skills/dev-orchestrator/references/`.

### Compare against a no-skill control

Use `node evals/pairs.mjs --check` to verify both setups offline. The [paired evaluation guide](evals/README.md#compare-codex-with-and-without-the-skill) covers collection and grading. It scores task correctness and scope independently of progress bars and menus. The [results](evals/RESULTS.md) distinguish matched starting conditions from actual agent performance.

### Scenario results

Across twelve rounds on 2026-12-19, 67 graded runs produced 41 passes, 25 partial results and one failure. The failed four-part feature scenario passed on rerun. These historical results cover the original 13 scenarios. The [current suite](evals/evals.json) includes seven more. See [the verification record](evals/RESULTS.md) for what ran on this revision.

| Harness | Pass | Partial | Could not run | Not run |
| --- | ---: | ---: | ---: | ---: |
| Claude Code | 8 | 5 | 0 | 0 |
| Codex | 11 | 2 | 0 | 0 |
| Antigravity CLI | 5 | 0 | 5 | 3 |

In round 12, Codex passed five of six scenarios, including grouped decisions and independent review of the original and corrected files. The notes scenario reproduced a tag bug and waited for approval. Its final reply omitted the choices shown in the event stream. Across five comparable decision turns, complete final menus went from three to four. These are single observations per case.

Claude Code hit its weekly limit before testing the latest revision. Earlier runs skipped progress lines and sometimes fixed existing work before independent review. Antigravity coverage remains limited by quota. The interactive check covered Orca only. The three-round review limit and Agent Team remain unverified. See the [scenario evidence and limitations](evals/RESULTS.md) and [manual Agent Team test](evals/manual/agent-team.md).

## Repository layout

```text
skills/dev-orchestrator/   The skill: SKILL.md (the core workflow, enough for a
                           small task) and references/ (full process, quality bar,
                           delegation guide, and a reference and a setup guide
                           per harness)
scripts/                   install.sh (installer) and validate.sh (skill checks)
tests/                     Installer, validator, comparison and runner tests
evals/                     Scenario evaluations: fixtures, uncommitted-work overlays,
                           runners, offline comparison, results and manual tests
docs/research/             Source comparisons and baseline measurements
.github/workflows/         CI: validation, tests and ShellCheck on every push and pull request
```

## Contributing

Run the checks before you open a pull request:

```sh
scripts/validate.sh
tests/run.sh
```

`scripts/validate.sh` checks the skill's frontmatter, body size, file references, harness and setup file headings, and that `references/full-process.md` names no other reference file. `tests/run.sh` runs the installer, validator, offline comparison, workflow and outcome tests in temporary directories with Node 20 or newer. See [comparing saved runs](evals/README.md#compare-saved-codex-runs) and the [research behind the changes](docs/research/2026-12-19-skill-comparison.md). CI runs both, plus `shellcheck scripts/*.sh tests/*.sh`.

A change to the skill must keep three rules:

1. `SKILL.md` frontmatter holds only keys allowed by the Agent Skills standard: `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`.
2. Every harness file in `skills/dev-orchestrator/references/` keeps the same section headings: Invocation, Asking the user, Execution modes, Task tracking, Not verified. Every setup file keeps Configuration paths, Instruction files, Not verified. Each harness has both files.
3. Harness facts come from official documentation or the installed CLI. Inferences and source-only claims are marked as such, and anything not confirmed is listed under "Not verified".

## License

MIT. See [LICENSE](LICENSE).
