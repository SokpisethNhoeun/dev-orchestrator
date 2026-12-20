# dev-orchestrator repository

This repository ships one portable Agent Skill, `dev-orchestrator`, for Claude Code, Codex and Antigravity. The skill is prompt text, so most changes here are changes to how a model behaves.

## Commands

- `scripts/validate.sh` checks the skill's structure, frontmatter, body size and file references.
- `tests/run.sh` runs the installer, validator, offline comparison, workflow and outcome tests. Use Node 20 or newer. The shell tests use temporary directories and a fake `HOME`. `node --test tests/workflow.test.mjs` exercises snapshots, menus, scenario metadata and runner failures with local CLI stand-ins.
- CI (`.github/workflows/validate.yml`) runs both, plus `shellcheck` on `scripts/*.sh tests/*.sh`.
- Use Git for the offline snapshot tests. `evals/` holds the scenario evaluations. They call real model CLIs and cost model usage; see `evals/README.md`.
- `node evals/pairs.mjs --check` verifies standalone fixture parity offline. Use `--live` with explicit IDs only for authorized model runs. For control versus skill use `node evals/compare.mjs --ab CONTROL/codex SKILL/codex` after grading correctness and scope. Keep these outcomes separate from formatting checks.
- `node evals/outcome.mjs <scenario-id> <project-dir>` grades the code a run left behind, with the same checks for a run with or without the skill. It reads the project and never changes it. Reference solutions live in `tests/outcome-solutions/`. The runner copies only the scenario's fixture into a temporary project, so an agent under test is given neither `evals/` nor `tests/`.
- `node evals/compare.mjs OLD/codex NEW/codex` compares saved runs without model calls. Keep raw transcripts outside the repository.
- `evals/manual/` holds tests a person runs by hand, such as Agent Team, which cannot run in a non-interactive session.

## Layout

- `skills/dev-orchestrator/SKILL.md` is the portable core, enough on its own for a small task. It names no harness-specific tool and is the only file that sends the agent to a reference file.
- `skills/dev-orchestrator/references/full-process.md` holds what every other task needs: how to ask, the mode choice, and the detail of stages 4 to 10. It names no other reference file.
- `skills/dev-orchestrator/references/delegation.md` covers worker briefs and the review loop.
- `skills/dev-orchestrator/references/harness-*.md` and `setup-*.md` hold everything harness-specific, one pair per harness. The harness file (invocation, questions, modes, task tracking) is read on every task that is not small; the setup file (configuration paths, instruction files) only before stage 5 creates configuration or stage 9 edits instruction files.
- `scripts/` holds the installer and validator, `tests/` their tests, `evals/` the scenario fixtures, runners and results.

## Rules for changing the skill

- Frontmatter in `SKILL.md` holds only keys from the Agent Skills standard (`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`). Harness-only keys break other harnesses.
- The description says what the skill is for and when to use it. It does not summarize the workflow, because a model that reads a summary may follow it and skip the body.
- Keep `SKILL.md` under 500 lines. Put detail in a reference file that `SKILL.md` links directly, and do not chain reference files.
- The three mode names are exactly "Agent Team", "Subagents" and "Single Agent" everywhere.
- Every harness file keeps the same section headings, in the same order, and so does every setup file, with its own headings. Each harness file has a matching setup file. `scripts/validate.sh` enforces this.
- Harness facts come from official documentation or the installed CLI. Mark source-only claims and inferences as such, list what could not be confirmed under "Not verified", and update the "Verified against" line when you recheck.
- Explain the reason for a rule in the skill text. Avoid all-caps emphasis and long prohibition lists.
- After changing skill behavior, rerun the affected scenarios in `evals/` and update `evals/RESULTS.md` with what was actually observed.
- In Claude Code a user-scope copy of the skill is loaded instead of a project copy. `evals/run-claude.sh` isolates this with `--setting-sources project,local`. After changing the skill, refresh any user-scope install with `scripts/install.sh --harness <name> --scope user --force`, or you will be running the old text.
- A progress or question rule that live runs keep skipping is a rule to redesign, not to repeat. The ten-lines-per-task rule was skipped on every run for two revisions before it was cut to the lines models do send.
- The skill differs from a plain agent in outcome only on requests that leave a decision open. Measure a questions change on scenarios with a scripted decision (13, 24, 25) and grade the plain side's first delivery separately from its corrected one. Clear requests (2, 5, 10) show only the added cost.
- Rewording a section that runs already follow is a behavior change, even when the meaning is kept. In Round D, showing the progress lines as an example transcript and folding stage 3 rule 3 into a size definition left the mode unstated in 3 of 14 runs and skipped the mode question on a feature. That version also shortened stages 7 to 10, so naming those two changes as the cause is an inference. Change one section at a time and rerun it.
- A short path for small tasks was tried in Round D and removed. It saved about $0.01 to $0.02 a run. The mode line on small tasks was unreliable with it and without it (7 of 12 runs and 2 of 4, see `evals/RESULTS.md`). Rerun scenarios 2 and 22 several times on each side before trying it again. Round E then split the skill into a short core and a full-process file (one commit on the branch `skill/split-core`): about $0.03 less on scenario 2 and no saving on tasks that read the full-process file. The mode line on scenario 2 was sent in 1 of 5 runs against 2 of 2 on the unsplit text, and runs sized small did not reliably follow pointers to steps that only the full-process file described (an instruction file for a project with none, the menu for several extras). The samples are small, so this held the split back without proving it harmful. Before another split, keep what a small task may need in the file every task reads.
- On Claude Code the skill's extra cost on a small task is mostly the skill text and its references being written to the prompt cache. A kilobyte of text is about $0.001 a run on Sonnet, so do not trade working wording for bytes. Keep the `SKILL.md` body at or under 24,000 bytes, where Antigravity's documentation says a preloaded body is cut from the bottom. `scripts/validate.sh` enforces this.
- A wording change can break a different scenario from the one it fixes. The small-task rule first made a four-part feature skip the mode question, so rerun a scenario on each side of any rule that draws a line.

## Rules for scripts

- `scripts/install.sh` stages copies next to each target. Preserve a recovery copy if restoration fails. Only replace or remove the `dev-orchestrator` skill at selected targets. It never edits settings or instruction files.
- Scripts target bash 3.2 and newer and use `set -euo pipefail`.
- Add or update a test in `tests/` with every behavior change.
