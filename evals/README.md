# Evals

Live checks of the `dev-orchestrator` skill in real agent CLIs. `evals.json` lists the eleven scenarios, their user turns and assertions, and a shared group of progress-line assertions; `RESULTS.md` holds the graded results of all five rounds (39 graded scenario runs), with the latest result per cell at the top.

Each runner copies a fixture from `fixtures/` to a fresh temp directory, commits it, installs the skill with `scripts/install.sh --scope project`, sends the scenario's turns and saves the raw output, the final reply and a `git status`/`git diff` snapshot per turn under `$EVALS_RAW_DIR` (default `$TMPDIR/evals-raw`).

```sh
evals/run-claude.sh s1-clarify                 # Claude Code (claude -p, model sonnet)
evals/run-codex.sh s2-mode-choice              # Codex (codex exec)
evals/run-antigravity.sh s4-team-unavailable   # Antigravity CLI (agy -p)
evals/run-claude.sh --baseline s1-clarify      # same first turn, no skill, no prefix
evals/run-claude.sh --fallback s8-improvements # scenario 8's fallback task
evals/run-claude.sh --continue <run-dir> "Implement item 1 only."   # next turn, same session
```

Turns marked with `when` in `evals.json` are not sent automatically; read the last reply and send them with `--continue`. Scenario 9 is a `--continue` turn on a session that offered an improvement list. Grade from the transcripts and the temp project (`git diff`, `node --test`), not from the agent's claims. `codex exec --json` does not show `spawn_agent` calls; look for the worker threads in the Codex session rollout files.

Cost: one CLI invocation per turn, each a full agent run with many model calls. Scenarios that stop at a question (1, 2, 4) cost about US$0.15 to 0.30 each on Claude Code with Sonnet; a Single Agent implementation about US$0.20 to 0.30; a Subagents turn about US$0.50 to 0.90. Round 1 (nine scenarios and three baselines on Claude Code) was 13 invocations, about US$4; round 2 on Claude Code (six scenarios, ten turns) was about US$2.50; round 3 was one Claude Code run (about US$0.16) and one Codex run; round 4 on Claude Code (scenarios 11 and 3, four turns) was about US$1.90, with six Codex runs and five Antigravity runs; round 5 was one Claude Code run of two turns (about US$0.60) and one Codex run. Codex runs used 55k to 220k input tokens each (mostly cached); Antigravity runs 50k to 77k tokens each.

The runners never pass permission-bypass flags. They use the signed-in profile of each CLI, so user-level instructions load into the sessions; see the limitations in `RESULTS.md`.
