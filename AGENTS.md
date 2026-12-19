# dev-orchestrator repository

This repository ships one portable Agent Skill, `dev-orchestrator`, for Claude Code, Codex and Antigravity. The skill is prompt text, so most changes here are changes to how a model behaves.

## Commands

- `scripts/validate.sh` checks the skill's structure, frontmatter and file references.
- `tests/run.sh` runs the installer and validator tests. They use temporary directories and a fake `HOME`.
- CI (`.github/workflows/validate.yml`) runs both, plus `shellcheck` on `scripts/*.sh tests/*.sh`.
- `evals/` holds the scenario evaluations. They call real model CLIs and cost model usage; see `evals/README.md`.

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

## Rules for scripts

- `scripts/install.sh` only creates, replaces or removes the `dev-orchestrator` skill directory at its targets. It never edits settings or instruction files.
- Scripts target bash 3.2 and newer and use `set -euo pipefail`.
- Add or update a test in `tests/` with every behavior change.
