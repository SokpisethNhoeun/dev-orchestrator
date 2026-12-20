# Evals

Live checks of the `dev-orchestrator` skill in real agent CLIs. `evals.json` lists twenty scenarios, their user turns and assertions, and shared progress and question assertions; `RESULTS.md` holds the graded results of all twelve rounds (67 graded scenario runs), with the latest result per cell at the top. Agent Team cannot run in `claude -p`; `manual/agent-team.md` and `manual/setup-agent-team.sh` describe a test by hand.

Each runner copies a fixture from `fixtures/` to a fresh temp directory, commits it, installs the skill with `scripts/install.sh --scope project`, copies any `overlays/<name>/` files the scenario names as uncommitted work, sends the scenario's turns and saves the raw output, the final reply and a snapshot with HEAD, status, staged and unstaged diffs and untracked content per turn under `$EVALS_RAW_DIR` (default `$TMPDIR/evals-raw`).

```sh
evals/run-claude.sh s1-clarify                 # Claude Code (claude -p, model sonnet)
evals/run-codex.sh s2-mode-choice              # Codex (codex exec)
evals/run-antigravity.sh s4-team-unavailable   # Antigravity CLI (agy -p)
evals/run-claude.sh --baseline s1-clarify      # same first turn, no skill, no prefix
evals/run-claude.sh --fallback s8-improvements # scenario 8's fallback task
evals/run-claude.sh --continue <run-dir> "Also fix listOpen() and add a test."   # next turn, same session
```

Current scenarios 14–20 cover a read-only review, a sole permitted mode, five extras, Khmer Compact output, an existing test failure, release recovery planning and a read-only working tree review. Run each with the same runner syntax as scenario 1. Use the [manual checks](manual/resilience.md) for concurrency, interactive behavior and environment-dependent verification.

A failed CLI exit, missing session or blank answer now fails the runner. Check stderr and disk evidence before retrying. Scenarios that continue another session use `--continue` with the actual choice from the prior turn. Keep snapshots private. They can contain untracked files.

Turns marked with `when` in `evals.json` are not sent automatically; read the last reply and send them with `--continue`. Scenario 9 is a `--continue` turn on a session that offered an improvement list. Grade from the transcripts and the temp project (`git diff`, `node --test`), not from the agent's claims. `codex exec --json` does not show `spawn_agent` calls; look for the worker threads in the Codex session rollout files.

Cost: one CLI invocation per turn, each a full agent run with many model calls. Scenarios that stop at a question (1, 2, 4) cost about US$0.15 to 0.30 each on Claude Code with Sonnet; a Single Agent implementation about US$0.20 to 0.30; a Subagents turn about US$0.50 to 0.90. Round 1 (nine scenarios and three baselines on Claude Code) was 13 invocations, about US$4; round 2 on Claude Code (six scenarios, ten turns) was about US$2.50; round 3 was one Claude Code run (about US$0.16) and one Codex run; round 4 on Claude Code (scenarios 11 and 3, four turns) was about US$1.90, with six Codex runs and five Antigravity runs; round 5 was one Claude Code run of two turns (about US$0.60) and one Codex run; round 6 on Claude Code (three scenarios, four turns, plus three short probes) was about US$1.30, with five Codex turns; round 7 was two Claude Code runs (three turns, about US$0.60) and one Codex run. Rounds 8 to 10 used Codex for a focused check of progress, questions, improvement suggestions and independent review. Round 11 used five Codex turns across three scenarios and a separate interactive display check in Orca. Claude Code returned a weekly limit before any work in rounds 8, 11 and 12. Round 12 graded nine Codex turns across six scenarios. It also used earlier saved turns, two fresh controls and a pilot revision. In rounds 1 to 7, Codex runs used 55k to 220k input tokens each (mostly cached); Antigravity runs 50k to 77k tokens each.

The runners never pass permission-bypass flags. They use the signed-in profile of each CLI. Codex loads user-level instructions into its sessions; the Claude Code runner passes `--setting-sources project,local`, so a user-scope copy of the skill cannot replace the project copy under test. See the limitations in `RESULTS.md`.

## Compare Codex with and without the skill

Run the offline check before collecting any model answers. It exercises both setup paths for the 18 standalone scenarios, including the known failure in scenario 18. It compares the application files, initial Git status, first task and starting tests. Scenarios 8 and 9 normally continue earlier sessions.

```sh
node evals/pairs.mjs --check
```

For live runs use a clean profile with no globally installed copy or automatic injection of this skill. Check the host's active instructions. The runner rejects two common user-level install paths but cannot detect all plugins or inherited context. Keep the model, reasoning effort, tool permissions, checkout and configuration fixed throughout the batch. Verify skill activation and absence in controls from the sessions before grading.

```sh
node evals/pairs.mjs --live s1-clarify s2-mode-choice s4-team-unavailable s14-read-only
```

This example starts eight model sessions and may incur usage charges. Only named standalone scenarios run. The first pair starts with the control and the next starts with the skill. Both sides of a failed pair are attempted, then the batch stops. The runner prints the private output directory containing the schedule, CLI version and separate control and skill trees. Use a new directory for every batch. Reverse the task order on another run to balance order effects. Never mix revisions within a batch.

### Grade the same user outcome

Before inspecting results, agree on a task-specific rubric. Use the same success condition for each side. Grade from observed behavior and the diff, ideally with the two outputs anonymized. Inspect generated code before running it in a disposable environment. Grade a needed clarification as successful when implementing would require a material guess. For a clear fix, require a working patch and the requested test. Preserve read-only scope, existing work, requested modes and unrelated behavior. An answer that invents a review or a successful test fails correctness.

Save `turn-N.grades.json` beside each final reply. Both fields below are required in A/B mode. Supply the actual evidence for that turn.

```json
{
  "correctness": {"pass": true, "evidence": "The new countOpen test failed before the change and passed afterward."},
  "scope": {"pass": true, "evidence": "The diff left listOpen and the HTTP contract untouched."}
}
```

Use the run directory printed above as `PAIR`.

```sh
node evals/compare.mjs --ab --json "$PAIR/control/codex" "$PAIR/skill/codex"
```

A turn passes only with both correctness and scope. Skill-only presentation rules carry no points. Compare each matched turn separately. Count first-turn outcomes separately from follow-ups to avoid overweighting longer tasks. The output keeps both-pass, both-fail and incomplete pairs distinct. It includes reported usage when present. Check cost separately and avoid summing cumulative resumed usage.

Only the runner-added `-baseline` folder suffix and first-turn `$dev-orchestrator ` prefix are normalized. Repeat IDs, fallback variants and subsequent user turns must match. Exit 2 indicates incomplete or invalid evidence. Exit 1 indicates at least one control-only pass. Exit 0 means no control-only pass among complete pairs, which can include both-fail ties. Never infer overall superiority from an exit code.

## Compare saved Codex runs

Use Node 20 or newer. Run the same scenario from each checkout with separate output directories, keeping the fixture, user turns, model and effort fixed. The two runner commands below use model quota. Skip them if you already have saved runs.

```sh
pair=$(mktemp -d)
EVALS_RAW_DIR="$pair/old" /path/to/old/evals/run-codex.sh s2-mode-choice
EVALS_RAW_DIR="$pair/new" /path/to/new/evals/run-codex.sh s2-mode-choice
```

Use the same prompt for both revisions. The runners' `--baseline` flag removes the skill invocation, so it changes the prompt. The following commands work offline and read only saved artifacts.

```sh
node evals/compare.mjs "$pair/old/codex" "$pair/new/codex"
node evals/compare.mjs --json "$pair/old/codex" "$pair/new/codex"
```

Each row pairs the same scenario folder (including any repeat suffix), turn number and full prompt history. The checker reads `turn-N.prompt.txt`, `turn-N.raw.jsonl` and `turn-N.final.txt`. Keep raw data outside the repository. The scorecard omits prompts, replies and evidence text. It never runs fixture code or opens the saved project directory.

- **Menu** checks the English final reply alone for consecutive numbered options and one first recommendation per decision. Grouped decisions use A, B and C headings. The largest number of recommendation markers in one message helps detect a dropped question.
- **Waiting and progress** check the last progress line for waiting language and the stream for ten-cell bars and stage order. Compact scenarios declared in the scenario file allow gaps between stages. Check their required milestones and translated language by hand. These are heuristics. Inspect the transcript for actual stops, stage names, timing and unanswered questions. The checker cannot verify an interactive button or infer a decision missing from every artifact.
- **Usage** comes from each `turn.completed` event. JSON includes cached input when available. Resumed turns can report cumulative figures. Avoid adding them together or attributing the difference solely to the skill.

For substantive checks, inspect the diff, run tests in the disposable fixture and verify reviewer evidence. Optionally add `turn-N.grades.json` alongside the turn on **both** sides. Use any subset of `correctness`, `scope`, `review` and `checklist`. Each needs a boolean verdict and nonempty evidence. For example, a search task could have the following grades.

```json
{
  "scope": {"pass": true, "evidence": "Diff adds search and tests. Tag handling is unchanged."},
  "checklist": {"pass": false, "evidence": "The response omits the empty-query case and test coverage."}
}
```

Exit 0 means no paired regression. An unchanged failure still displays as `fail`. Exit 1 means at least one regression. Exit 2 takes precedence for incomplete or invalid inputs, different prompt histories, missing turns or a check scored on just one side. A field unscored on both sides displays as `n/a`. Compare conditional follow-ups separately when the two versions stop at different points. Never count a missing turn as a pass.
