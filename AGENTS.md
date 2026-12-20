# dev-orchestrator repository

This repository ships one portable Agent Skill, `dev-orchestrator`, for Claude Code, Codex and Antigravity. The skill is prompt text, so most changes here are changes to how a model behaves.

## Commands

- `scripts/validate.sh` checks the skill's structure, frontmatter and file references.
- `tests/run.sh` runs the installer, validator, offline comparison and workflow tests. Use Node 20 or newer. The shell tests use temporary directories and a fake `HOME`. `node --test tests/workflow.test.mjs` exercises snapshots, menus, scenario metadata and runner failures with local CLI stand-ins.
- CI (`.github/workflows/validate.yml`) runs both, plus `shellcheck` on `scripts/*.sh tests/*.sh`.
- Use Git for the offline snapshot tests. `evals/` holds the scenario evaluations. They call real model CLIs and cost model usage; see `evals/README.md`.
- `node evals/pairs.mjs --check` verifies standalone fixture parity offline. Use `--live` with explicit IDs only for authorized model runs. For control versus skill use `node evals/compare.mjs --ab CONTROL/codex SKILL/codex` after grading correctness and scope. Keep these outcomes separate from formatting checks.
- `node evals/compare.mjs OLD/codex NEW/codex` compares saved runs without model calls. Keep raw transcripts outside the repository.
- `evals/manual/` holds tests a person runs by hand, such as Agent Team, which cannot run in a non-interactive session.

## Layout

- `skills/dev-orchestrator/SKILL.md` is the portable core. It names no harness-specific tool.
- `skills/dev-orchestrator/references/delegation.md` covers worker briefs and the review loop.
- `skills/dev-orchestrator/references/harness-*.md` hold everything harness-specific, one file per harness.
- `scripts/` holds the installer and validator, `tests/` their tests, `evals/` the scenario fixtures, runners and results.

## Rules for changing the skill

- Frontmatter in `SKILL.md` holds only keys from the Agent Skills standard (`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`). Harness-only keys break other harnesses.
- The description says what the skill is for and when to use it. It does not summarize the workflow, because a model that reads a summary may follow it and skip the body.
- Keep `SKILL.md` under 500 lines. Put detail in a reference file that `SKILL.md` links directly, and do not chain reference files.
- The three mode names are exactly "Agent Team", "Subagents" and "Single Agent" everywhere.
- Every harness file keeps the same section headings, in the same order. `scripts/validate.sh` enforces this.
- Harness facts come from official documentation or the installed CLI. Mark source-only claims and inferences as such, list what could not be confirmed under "Not verified", and update the "Verified against" line when you recheck.
- Explain the reason for a rule in the skill text. Avoid all-caps emphasis and long prohibition lists.
- After changing skill behavior, rerun the affected scenarios in `evals/` and update `evals/RESULTS.md` with what was actually observed.
- In Claude Code a user-scope copy of the skill is loaded instead of a project copy. `evals/run-claude.sh` isolates this with `--setting-sources project,local`. After changing the skill, refresh any user-scope install with `scripts/install.sh --harness <name> --scope user --force`, or you will be running the old text.
- A wording change can break a different scenario from the one it fixes. The small-task rule first made a four-part feature skip the mode question, so rerun a scenario on each side of any rule that draws a line.

## Rules for scripts

- `scripts/install.sh` stages copies next to each target. Preserve a recovery copy if restoration fails. Only replace or remove the `dev-orchestrator` skill at selected targets. It never edits settings or instruction files.
- Scripts target bash 3.2 and newer and use `set -euo pipefail`.
- Add or update a test in `tests/` with every behavior change.
