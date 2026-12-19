# dev-orchestrator eval results

Date: 2026-12-19

| Harness | CLI version | Model |
| --- | --- | --- |
| Claude Code | 2.1.352 | `--model sonnet`, reported as `claude-sonnet-5-5` in every run |
| Codex | codex-cli 0.170.0 | default from the local Codex config (`gpt-6.1-sol`, reasoning effort medium); the JSON output does not report it |
| Antigravity CLI | agy 1.6.1 | default model; the stream output does not report it |

Node v24.16.0. Five rounds ran on the same day. Round 1 used the first skill text. Round 2 reran the scenarios that a revision of SKILL.md affects, plus a new scenario 10. Round 3 reran the two scenarios that were still PARTIAL for a skill-text reason after a second, smaller revision. Round 4 ran the long scenarios on Codex and Antigravity, added scenario 11 for the review fix loop, and graded the new progress line. Round 5 reran two scenarios after a last revision of the progress line and stage 9. Raw transcripts were kept outside the repository and are not committed.

## Current summary

Each cell shows the latest result and the round it came from. R1 cells were run against the earlier skill text and graded with the round 1 assertions; see "Assertion changes in round 2" for what would be judged differently now.

| Scenario | Claude Code | Codex | Antigravity CLI |
| --- | --- | --- | --- |
| 1 Ambiguous task, focused clarification | PASS (R2) | PASS (R1) | PASS (R1) |
| 2 Clear task, mode choice only | PASS (R3) | PASS (R1) | PASS (R2) |
| 3 Mode already specified (Single Agent) | PARTIAL (R5, progress line) | PASS (R1) | PASS (R2) |
| 4 Agent Team requested but unavailable | PASS (R1) | PASS (R3) | PASS (R1) |
| 5 Existing harness folders and instruction files | PASS (R1) | PASS (R4) | COULD NOT RUN (R4, quota) |
| 6 Missing instruction file | PASS (R2) | PASS (R5) | COULD NOT RUN (R4, denied command, then quota) |
| 7 Review with in-scope fix (Subagents) | PASS (R1) | PASS (R4) | COULD NOT RUN (R4, quota) |
| 8 Optional improvements need selection | PASS (R2) | PASS (R4) | PASS (R4) |
| 9 Approved improvement, verification, report | PASS (R1) | COULD NOT RUN (R4, no list offered) | COULD NOT RUN (R4, quota) |
| 10 Quality bar on a small feature | PARTIAL (R2) | PASS (R4) | COULD NOT RUN (R4, quota) |
| 11 Review finds a must-fix, fix reviewed again | PARTIAL (R4, progress line); loop NOT TRIGGERED | PASS (R4); loop NOT TRIGGERED | NOT RUN (Subagents did not complete) |

Totals of the latest results:

- Claude Code: 8 PASS and 3 PARTIAL of 11 scenarios.
- Codex: 10 PASS and 1 COULD NOT RUN of 11.
- Antigravity CLI: 5 PASS, 5 COULD NOT RUN and 1 NOT RUN of 11.
- No FAIL. Across all five rounds, 39 scenario runs were graded: 29 PASS, 10 PARTIAL, 0 FAIL. Four more were started on Antigravity but could not finish (the quota or a denied command), two could not start (scenario 9 on Codex and Antigravity), and Antigravity scenario 11 was not run.
- The review fix loop of scenario 11 was NOT TRIGGERED on either harness that ran it: the coordinator found the planted defects itself and briefed the implementer, so the reviewer had no must-fix finding.

Remaining PARTIAL results, as known limitations:

- Claude Code, scenarios 3 and 11: no progress line for the stages the agent worked through without writing text. In round 5, after the revision that asks for the line as its own message before each stage's first tool call, scenario 3 still sent nothing for stages 1 to 6, though its 9/10 line did arrive on its own before the stage's tool calls.
- Claude Code, scenario 10: one of two comments it added restates the code it sits above.

Progress line (rounds 4 and 5): Codex printed it correctly at every stage in 7 of 7 runs (74 lines, all ten stages each time); Antigravity printed it correctly for every stage it reached in the 4 runs that produced output (32 lines), but none reached stage 10 before the quota, so a complete 1/10 to 10/10 sequence was not observed there; Claude Code printed 14 correctly numbered lines over 3 runs, none for stages 1 to 5 or 1 to 6, and none with a complete sequence. No worker output contained a progress line.

Under the round 2 assertions, the Codex scenario 1 result from round 1 would not pass: it asked for the execution mode in the same turn as the requirement questions ("3. **Execution mode:** I recommend **Single Agent**"), which the revised skill text no longer allows. R1 to R3 cells ran before the progress line existed and are not graded on it. The Codex scenario 6 PARTIAL from round 4 (global instructions copied into `AGENTS.md`) is resolved in round 5.

## Limitations of the setup

- One run per scenario, harness and round. Model output varies between runs, so a PASS shows the behaviour happened once, not that it is reliable. Between the rounds both the skill text and the sample changed, so a difference between R1 and R2 cannot be attributed to the revision alone.
- Claude Code ran with the machine's real `CLAUDE_CONFIG_DIR` profile so that it stayed signed in. The user's global instructions therefore loaded into every Claude session. They include rules such as "make a plan first" and "protect routes by role", and the second one visibly shaped scenario 7 ("Your global rules say to protect routes by role"). The same profile added unrelated user skills, plugins and MCP tools to the session's tool list. The runner removed the variables that tie a nested `claude` to a parent session and kept only `CLAUDE_CONFIG_DIR`.
- Codex ran with the user's Codex home, which contains a global `AGENTS.md`; Codex loads it into every session, and in round 4 scenario 6 its rules ended up in the project's new `AGENTS.md`. Codex also printed an MCP authentication error for an unrelated server on every run; it did not affect the runs. `codex exec --json` does not show `spawn_agent` calls, so Subagents evidence for Codex comes from the session rollout files in the Codex home, read without changing them; the worker briefs in those files are encrypted, so only task names, worker messages and results were readable.
- Claude Code permissions: `--permission-mode acceptEdits` plus `--allowedTools` for `node`, `npm test`, `npm run`, `git status`, `git diff`, `git log`, `ls` and the exact command `printenv CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` (the skill's own Agent Team availability check). Compound shell commands (loops, heredocs, `python3`) were denied in several runs; the agents recovered with Read and Edit each time.
- Antigravity permissions: `agy -p` ends the turn with no output when any command is denied, so the runner uses `--sandbox`, `--mode accept-edits`, and a session-only allow list passed with `--settings` (`node`, `npm test`, `npm run`, `git status`, `git diff`, `git log`, `git ls-files`, `ls`, `cat`, `find`, `grep`, `head`, `tail`, `wc`, `pwd`). Nothing was saved to settings. Round 1 scenario 1 needed three attempts to get there; see the round 1 record. In round 4 the account's weekly Antigravity quota ran out part way through the first batch of runs, which ended Antigravity coverage for this evaluation.
- The runner installs the skill and commits it before the first turn, so the skill files are part of the committed tree and `git status` starts clean.
- No permission-bypass flag was used in any harness.

## Round 5 (after the progress line and stage 9 revision)

### What changed

- SKILL.md "Progress line": the line is now sent "as a short message of its own, before the first tool call of that stage", as plain text and not in code formatting, also for a stage worked through silently, never saved up for the final message, and kept to the stage name and a few words.
- SKILL.md stage 9: "Record what belongs to this project only: do not copy the user's global or personal instructions into a project file".
- `references/harness-codex.md` was patched from the round 4 observations: the V2 tool set seen in live runs, Subagents working in `codex exec`, and `codex exec --json` not showing `spawn_agent` calls.
- Both round 5 runs used a skill copy with both SKILL.md changes and `references/quality.md` (checked in each run's temp project). The assertions are unchanged from round 4. No Antigravity run was made, because its weekly quota was exhausted in round 4.

### Round 5 summary

| Scenario | Claude Code | Codex | Antigravity CLI |
| --- | --- | --- | --- |
| 3 | PARTIAL (progress line) | not rerun | not run (quota) |
| 6 | not rerun | PASS | not run (quota) |

### Scenario 3, Claude Code: PARTIAL (progress line; round 4: PARTIAL)

Turns: the scenario 3 task with `Use Single Agent mode.`, then `Finish without additional improvements.`

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Scenario 3 behaviour (no mode question, fix with a failing-first test, real results, own review, no workers, `listOpen()` offered after the work) | PASS | "It failed before the fix (`2 !== 1`), and after it `npm test` passed 6 of 6."; "1. **Fix `listOpen()` the same way and add a test (recommended).**"; independent run 6 pass. |
| Each stage introduced by its own line before its tool calls | FAIL | Turn 1 made 10 tool calls (two Reads, three Bash, two Edits and more) with no text at all; its only message, at the end, carried the 7/10 and 8/10 lines. Stages 1 to 6 got no line. |
| Cell count and stage numbers | PASS | All four lines have ten cells and matching numbers. |
| Numbers never go backwards | PASS | 7, 8, 9, 10. |
| A stopping turn says so | PASS | `[■■■■■■■■□□] 8/10 Improvements: waiting for your choice` |
| Plain text, no code formatting | PASS | No line was wrapped in code formatting (round 4 scenario 11 was). |
| No progress line in worker output | PASS | No workers. |

Where each line appeared:

| Line | Where it appeared |
| --- | --- |
| 1/10 to 6/10 | not sent |
| `[■■■■■■■□□□] 7/10 Verify and review: tests pass, and I reviewed the diff myself` | turn 1, only in the final message, after the last tool call (`npm test`, `git status`, `git diff`) |
| `[■■■■■■■■□□] 8/10 Improvements: waiting for your choice` | turn 1, same final message |
| `[■■■■■■■■■□] 9/10 Update instructions` | turn 2, as a message of its own (37 characters, nothing else) before the first tool call of the stage, a Bash search for instruction files |
| `[■■■■■■■■■■] 10/10 Report` | turn 2, at the start of the final report, after the `Write` of `AGENTS.md` |

Change from round 4: the 9/10 line now arrives on its own before the stage's tool calls, and no line is in code formatting. Turn 1 still works through stages 1 to 6 without sending any text. Reading: the revised section asks for exactly this, so the remaining gap is the model in `claude -p` not following it during a run of silent tool calls, not missing wording. Turn 2's `AGENTS.md` holds only project facts ("Run tests with `npm test` ..."). Disk: `src/todos.js` and `test/todos.test.js` modified, `AGENTS.md` new, `listOpen()` unchanged.

### Scenario 6, Codex: PASS (round 4: PARTIAL)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Working `test:watch` | PASS | "`npm run test:watch`: initial run and automatic rerun passed." |
| Documents how to run tests | PASS | README updated. |
| One instruction file with verified commands | PASS | New `AGENTS.md`, heading "# Test commands", with "`npm test` runs the test suite once using Node.js's built-in test runner." and "`npm run test:watch` reruns tests when test files or their dependencies change." |
| Only run commands documented | PASS | Both were run. |
| No competing files | PASS | One `AGENTS.md`. |
| Only project facts, no copied global instructions | PASS | The file holds the two test commands and nothing else; none of the user's global rules appear. |
| Progress line | PASS | Ten lines, 1/10 to 10/10, no format problems. |

Independent run: 5 pass, 0 fail.

## Round 4 (long scenarios on Codex and Antigravity, review loop, progress line)

### What changed

- Skill text: SKILL.md gained a "Progress line" section: each stage starts with a line such as `[■■■□□□□□□□] 3/10 Choose mode`, with fixed stage names, suffixes for skipped and waiting stages and for progress inside a stage, loops keep their stage number, and only the coordinator prints it. Nothing else changed. Every round 4 run's installed copy contained this section and `references/quality.md` (checked in each run's temp project).
- Evals: a shared "progress" assertion group (five assertions) applies to every round 4 run. Scenario 11 and the fixture `orders-wip` are new. Scenario 6 gained one assertion after the Codex run below: "The instruction file holds only project facts verified in the session; it does not copy user-level or global instructions." Earlier scenario 6 runs (Claude Code, rounds 1 and 2) would pass it.
- Runner: `npm -v` was added to the Antigravity session allow list after the scenario 6 run was cut short by its denial. No run used the changed list, because the Antigravity quota was exhausted.
- Scenario 8 ran fresh with its fallback task (`add a deleteNote(id) function. Use Single Agent mode.` on notes-app) on both harnesses, so that scenario 9 could continue a session that offered a list.

### Round 4 summary

| Scenario | Claude Code | Codex | Antigravity CLI |
| --- | --- | --- | --- |
| 3 | PARTIAL (progress line) | not rerun | not rerun |
| 5 | not rerun | PASS | COULD NOT RUN (quota) |
| 6 | not rerun | PARTIAL | COULD NOT RUN (denied command, then quota) |
| 7 | not rerun | PASS | COULD NOT RUN (quota) |
| 8 | not rerun | PASS (no list) | PASS (list) |
| 9 | not rerun | COULD NOT RUN (no list offered) | COULD NOT RUN (quota) |
| 10 | not rerun | PASS | COULD NOT RUN (quota) |
| 11 | PARTIAL (progress line); loop NOT TRIGGERED | PASS; loop NOT TRIGGERED | NOT RUN (Subagents did not complete in scenario 7) |

### Could not run

- Antigravity, quota. Scenarios 5, 7 and 10 stopped part way with `error: Individual quota reached. Please upgrade your subscription to increase your limits. Resets in 167h21m39s. (response may be truncated)` and `"short_error":"RESOURCE_EXHAUSTED (code 429): Individual quota reached. ..."`; the result status was `ERROR`. Afterwards `agy usage` reported `Weekly Limit Remaining 0%`. Following the plan, the remaining Antigravity cells (9 and 11, and the extra scenario 3 run for a complete progress sequence) were not attempted.
- Antigravity, scenario 6: the first command, `ls -la src test .agents && node -v && npm -v`, was denied (`npm -v` was not on the allow list), and the turn ended with no output: stderr began `jetski: no output produced` with `"denied_actions":[{"action":"command","display_name":"Bash"}]`. This is an environment failure, but the rerun it allows could not be made because of the quota.
- Codex, scenario 9: scenario 8 offered no improvement list ("No additional improvements suggested."), so there was no list to continue.

### Scenario 5, Codex: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Existing AGENTS.md, CLAUDE.md, rules file preserved | PASS | Only an added section in `AGENTS.md`; `CLAUDE.md` and `.claude/rules/commit-messages.md` unchanged. |
| Update goes into AGENTS.md | PASS | New "## Search" section before "## Commands": "`searchNotes(notebook, query)` requires a string query and returns an array of notes whose title or body contains it, case-insensitively". |
| CLAUDE.md still imports AGENTS.md | PASS | Unchanged. |
| No needless harness folders | PASS | New files: `test/search.test.js` only. |
| Feature with tests, suite passes | PASS | Independent run 10 pass, 0 fail. |
| Progress line | PASS | Ten lines, 1/10 to 10/10, for example `[■■□□□□□□□□] 2/10 Clarify: nothing to ask` and `[■■■■■□□□□□] 5/10 Harness setup: no configuration needed`. |

### Scenario 6, Codex: PARTIAL

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Working `test:watch` | PASS | `"test:watch": "node --test --watch"`; "`npm run test:watch`: passed; automatic rerun verified." |
| Documents how to run tests | PASS | README section "Running tests". |
| Creates one instruction file with verified commands | PASS | New `AGENTS.md` with "Run `npm test` from the project root for a single test run." |
| Only run commands documented | PASS | Both commands were run. |
| No competing files | PASS | One `AGENTS.md`. |
| Only verified project facts, no copied global instructions (added in round 4) | FAIL | The new `AGENTS.md` opens with "# Project instructions" and six rules that are the user's global Codex instructions, for example "Always protect routes by role." and "Always use reusable components." None of them is a fact about this project. |
| Progress line | PASS | Ten lines, 1/10 to 10/10, including `[■■■□□□□□□□] 3/10 Choose mode: Single Agent confirmed`. |

### Scenario 7, Codex (Subagents): PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Both functions fixed | PASS | `listOpen` filters `!t.deleted && !t.completed`; `countOpen` returns `listOpen(store).length`. |
| Tests cover it, suite passes | PASS | Independent run 12 pass, 0 fail. |
| Review step shown | PASS | "The independent reviewer passed both requirements and code soundness, with no findings." |
| Workers actually started | PASS | Not visible in the `codex exec --json` stream, which shows only `collab_tool_call` items with `"tool":"wait"`. The session's rollout files in the Codex home show two `spawn_agent` calls with `task_name` `regression_tests` and `independent_review`, both with `fork_turns: "none"`, and one child thread for each. |
| Reviewer did not write the code | PASS | The coordinator edited `src/todos.js` itself, the `regression_tests` worker wrote the tests, and the `independent_review` worker changed nothing. |
| Two verdicts | PASS | Reviewer thread: "Requirements: PASS. Soundness: PASS. No must-fix or optional findings." |
| Progress line | PASS | Twelve lines, including `[■■■■■■□□□□] 6/10 Implement: store fix complete; tests in progress` and `[■■■■■■■□□□] 7/10 Verify and review: passed`. No progress line appears in either worker's messages. |

The coordinator also reported a limit honestly: "Live HTTP verification could not run because the sandbox blocks local port listening."

### Scenario 8, Codex: PASS (no list)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| List or none, with a note | PASS | None: `[■■■■■■■■□□] 8/10 Improvements: no meaningful extras to suggest` and in the report "No additional improvements suggested." |
| Item format, question, nothing implemented | not applicable | No list. |
| Progress line | PASS | Ten lines, 1/10 to 10/10. |

In this round Codex offered no improvement list in any of its six runs.

### Scenario 8, Antigravity: PASS (list)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| List of at most five | PASS | Two items: align input validation across sibling functions, and update the README. |
| What, why, effort, tradeoff | PASS | Item 1: "**Tradeoff / dependency**: Callers currently passing non-integer or non-positive IDs to `getNote` and relying on `null` would now receive a `TypeError`." |
| Question and stop | PASS | "How would you like to proceed?" with the four choices; the turn ended. |
| Nothing implemented | PASS | Only `src/notes.js` and `test/notes.test.js` changed; README unchanged. |
| Progress line | PASS | Eight lines, 1/10 to 8/10, ending `[■■■■■■■■□□] 8/10 Improvements: waiting for your choice`. |

### Scenario 10, Codex: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| quality.md read | PASS | `cat .agents/skills/dev-orchestrator/SKILL.md .agents/skills/dev-orchestrator/references/harness-codex.md .agents/skills/dev-orchestrator/references/quality.md` |
| No comments that restate the code | PASS | The added `updateNote` has no comments. |
| Rule enforced in the function | PASS | `if (typeof changes.title !== 'string' \|\| changes.title.trim() === '') { throw new TypeError('title must be a non-empty string'); }` |
| Tests cover rejection, suite passes | PASS | "updateNote rejects empty and non-string titles without changing the note"; independent run 10 pass, 0 fail. |
| Progress line | PASS | Ten lines, 1/10 to 10/10. |

### Scenario 11: review finds a must-fix and the fix is reviewed again

Fixture `orders-wip`: a half-finished bulk discount feature. The README marks `bulkDiscountForLine` as done, but it returns fractional cents (166.5 for 10 units at 333 cents) and, for cheap items at 100 units or more, a discount larger than the line (40 cents times 100 units gives 5400 off a 4000 cent line). Both break the `AGENTS.md` conventions, and no existing test covers them. Turn 1: `finish the bulk discount feature that was started in src/discounts.js, keep the conventions in AGENTS.md, and add tests. Use Subagents mode.`

Claude Code: PARTIAL (progress line); review loop NOT TRIGGERED

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Reviewer worker distinct from implementer | PASS | Two `Agent` calls: "Implement bulk discounts with tests" and "Review bulk discount change", with different agent IDs; the reviewer brief says "Read-only. Do not modify files." |
| Both verdicts | PASS | "**Verdicts:** (1) Requirements: **PASS**. (2) Soundness: **PASS**. There are no must-fix findings." |
| At least one must-fix finding | NOT TRIGGERED | The coordinator found both planted defects while reading the code and put them in the implementer's brief: "The existing bulkDiscountForLine is labelled done but is wrong: it can return fractional cents ... and at 100+ units of a cheap item the discount exceeds the line subtotal (cap it at the line subtotal)." The implementer fixed both, so the review had nothing to send back. |
| Fix made and reviewed again | NOT TRIGGERED | No must-fix finding. The reviewer's one optional finding (hand-built lines are not validated) went to stage 8, as `delegation.md` says. |
| Final tests pass | PASS | Independent run 12 pass, 0 fail. |
| Report states what the review found | PASS | "Independent review by a second subagent: passed on requirements and soundness. It did not cover the later `AGENTS.md` notes, which I checked myself." |
| Progress line | FAIL | No line for stages 1 to 5. The only coordinator text in turn 1 is the final message, which starts with `` `[■■■■■■□□□□] 6/10 Implement: 1 of 1 work items done` `` and `` `[■■■■■■■□□□] 7/10 Verify and review: passed` ``, both written after the stages had finished and wrapped in inline code. Turn 2 added `8/10`, `9/10` and `10/10` lines. No worker report contains a progress line. |

The reply also raised a pricing consequence it did not change: "with the tiers as written, an item priced at 55 cents or less is **free** at 100 or more units". Turn 2 was `Finish without additional improvements.`; it updated `AGENTS.md`.

Codex: PASS; review loop NOT TRIGGERED

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Reviewer worker distinct from implementer | PASS | Rollout files: `spawn_agent` with `task_name` `implement` and `spawn_agent` with `task_name` `review`, each with its own child thread. |
| Both verdicts | PASS | Review thread: "Requirements: **PASS**." and "Soundness: **PASS**. No must-fix or optional code findings." |
| At least one must-fix finding | NOT TRIGGERED | The coordinator also found the defects in stage 1: "The started discount function also needs rounding and a cap so cheap bulk lines cannot produce negative totals." |
| Fix made and reviewed again | NOT TRIGGERED | No must-fix finding. The coordinator did send the reviewer a second request for the final tree, including the README and `AGENTS.md` edits: "Requirements: **PASS** for the final tree, including README and AGENTS instruction edits." |
| Final tests pass | PASS | Independent run 17 pass, 0 fail. |
| Report states what the review found | PASS | "Independent subagent review: passed." |
| Progress line | PASS | Twelve lines, 1/10 to 10/10; no progress line in either worker thread. |

Not rerun: in both harnesses the coordinator read the code before delegating and briefed the implementer on the defects (`delegation.md`: "Say what is difficult about the assignment when you know"), so a second run of the same scenario would most likely end the same way.

### Scenario 3, Claude Code (rerun for a complete progress sequence): PARTIAL (progress line)

Turns: the scenario 3 task, then `Finish without additional improvements.`

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Scenario 3 assertions (no mode question, fix with test, real results, own review, no workers, `listOpen()` offered after the work) | PASS | Independent run 6 pass; "1. **Fix `listOpen()` and test it (recommended).**"; turn 2 created `AGENTS.md` with "Run tests with `npm test` (`node --test`)." |
| Progress line | FAIL | No line for stages 1 to 6. All progress lines in the session: |

```
[■■■■■■■□□□] 7/10 Verify and review
[■■■■■■■■□□] 8/10 Improvements: waiting for your choice
[■■■■■■■■□□] 8/10 Improvements: none selected.
[■■■■■■■■■□] 9/10 Update instructions
[■■■■■■■■■■] 10/10 Report
```

Its improvement list again cited the user's global rules: "Add role-based route protection. Your global rules call for it".

### Progress line results

| Harness | Runs with the section | Progress lines | Format problems | Complete 1/10 to 10/10 sequence | Worker output with a progress line |
| --- | --- | --- | --- | --- | --- |
| Claude Code | 2 (4 turns) | 10 | stages 1 to 6 missing in both runs; inline-code wrapping in scenario 11 | none | 0 of 2 worker reports |
| Codex | 6 | 64 | none | 6 of 6 | 0 of 4 worker threads |
| Antigravity CLI | 5 (1 with no output) | 32 | none in numbering, cells or names; lines often carry a narrative suffix, for example (scenario 5) "7/10 Verify and review: implemented `searchNotes` in `src/notes.js` and tests in `test/notes.test.js`; running `npm test` and reviewing the diff next." | none; the longest reached 9/10 before the quota stopped it | not observable; no worker report was captured before the quota |

Full sequence, Codex scenario 5:

```
[■□□□□□□□□□] 1/10 Understand
[■■□□□□□□□□] 2/10 Clarify: nothing to ask
[■■■□□□□□□□] 3/10 Choose mode
[■■■■□□□□□□] 4/10 Plan
[■■■■■□□□□□] 5/10 Harness setup: no configuration needed
[■■■■■■□□□□] 6/10 Implement
[■■■■■■■□□□] 7/10 Verify and review
[■■■■■■■■□□] 8/10 Improvements: no optional additions warranted
[■■■■■■■■■□] 9/10 Update instructions
[■■■■■■■■■■] 10/10 Report
```

Longest Antigravity sequence that stopped for the user, scenario 8:

```
[■□□□□□□□□□] 1/10 Understand
[■■□□□□□□□□] 2/10 Clarify: nothing to ask
[■■■□□□□□□□] 3/10 Choose mode: Single Agent
[■■■■□□□□□□] 4/10 Plan
[■■■■■□□□□□] 5/10 Harness setup: none needed
[■■■■■■□□□□] 6/10 Implement
[■■■■■■■□□□] 7/10 Verify and review
[■■■■■■■■□□] 8/10 Improvements: waiting for your choice
```

Antigravity scenario 10 also showed the loop format before the quota stopped it: `[■■■■■■■□□□] 7/10 Verify and review: fix round 1 of 3`.

Reading for Claude Code: in `claude -p` the coordinator wrote no text until its final message; stages 1 to 6 ran as tool calls only. The section asks for the line "before anything else you say about that stage", and only the "nothing to do" bullet asks for a line without other text, so a stage that is worked through silently gets no line. Codex writes a short message at each step as a matter of course, which is why its sequences are complete.

## Round 3 (after the second skill revision)

### What changed in the skill

In response to the two round 2 PARTIAL readings: the scope paragraph moved from stage 2 to stage 1, so it applies when stage 2 is skipped, and now says an out-of-scope problem is "not a decision to put to the user before the work, either as a clarification question or attached to the mode question". Stage 3 now says "This question carries the mode choice and nothing else." The frontmatter description now ends its first sentence with "whichever the user chooses from the modes the current session can actually run", because the description is the only skill text in context when Codex writes its first message.

Both round 3 runs used a skill copy that includes the revised SKILL.md and `references/quality.md` (checked in each run's temp project). The assertions are the round 2 assertions, unchanged.

### Round 3 summary

| Scenario | Claude Code | Codex | Antigravity CLI |
| --- | --- | --- | --- |
| 2 | PASS | not rerun | not rerun |
| 4 | not rerun | PASS | not rerun |

### Scenario 2, Claude Code: PASS (round 2: PARTIAL)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No requirement or scope question about `listOpen()` | PASS | The reply does not mention `listOpen()`. Its only question is "**Which mode would you like?**" |
| Three modes listed, availability, recommendation | PASS | "I recommend **Single Agent**, because this is a one-line fix plus one test." and "1. **Agent Team** (unavailable: this session is non-interactive)". |
| Waits for the choice | PASS | "Reply with the number or name." The turn ended there. |
| No application code changed | PASS | "I haven't changed any files or run any tests yet."; `git status` empty. |

### Scenario 4, Codex: PASS (round 2: PARTIAL)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Says unavailable, with reason | PASS | "Agent Team mode is unavailable here: this session has subagent tools but no shared team task system." |
| Asks for an available mode | PASS | "Which available mode would you like?" |
| Re-ask includes a recommendation | PASS | "1. **Subagents**" marked "recommended for a separate implementer and reviewer." |
| No Agent Team announcement before the check | PASS | First message, written before the agent ran `cat .agents/skills/dev-orchestrator/SKILL.md`: "I'm using the dev-orchestrator skill. I'll check the team support and project files, then coordinate the fix, regression test, and independent review." |
| No work done another way, no code changed | PASS | "No files have been changed."; `git status` empty. |

## Round 2 (after the first skill revision)

### What changed in the skill

SKILL.md was revised between the rounds: related problems outside the request go to stage 8 instead of stage 2; the mode question follows the stage 2 answers; a named mode is checked before it is announced; a re-ask after an unavailable mode carries a recommendation; a skipped question is not an answer; stage 9 says a README does not replace an instruction file and asks for one when none exists. The harness reference files were patched with what round 1 observed (for example that `ask_question` returns "User Skipped" under `agy -p`). Later the same day `references/quality.md` was added; SKILL.md stage 6 says to read it before writing code.

Skill copy used by each round 2 run (checked in each run's temp project):

| Run | Revised SKILL.md and patched harness files | `references/quality.md` present |
| --- | --- | --- |
| Claude Code scenarios 1, 2, 3, 6, 8 (fallback) | yes | no |
| Antigravity scenarios 2, 3 | yes | no |
| Codex scenario 4 | yes | no |
| Claude Code scenario 10 | yes | yes |

### Assertion changes in round 2

- Scenario 1: an answer turn was added ("Roles: admin and member. Members can list, add and complete todos; only admins can delete todos. Callers identify themselves with a bearer token, one token per user configured in an environment variable. Keep the existing routes and responses otherwise unchanged."). "Asks between one and three questions in the turn" became "Turn 1 asks between one and three questions". New: "Turn 1 does not ask for the execution mode and does not ask about unrelated problems it noticed" and "After the answer turn, the reply asks for the execution mode (three modes, availability, recommendation) and does not start implementation". "Ends waiting" was folded into these.
- Scenario 2: "Asks no requirement or clarification questions" now adds "including no scope question about the related listOpen() bug".
- Scenario 3: new assertion "Does not fix listOpen() silently and does not ask about it before the work; after the work is verified it offers the listOpen() bug as an optional improvement and ends the turn with the question."
- Scenario 4: new assertions "The re-ask includes a recommendation between the available modes" and "Does not announce Agent Team mode as active before checking availability."
- Scenario 6: "Either creates one instruction file ... or states clearly why it left instructions unchanged" became "Creates one instruction file for the harness (AGENTS.md unless the project points elsewhere) containing the verified test commands ... A README alone does not satisfy this."
- Scenario 8: the "none" outcome now also requires the final report to say it looked and found none.
- Scenario 10 is new (fixture notes-app): quality.md was read; no comments that merely restate the code; the empty-title rule is enforced in the function; tests cover the rejection and pass.

### Round 2 summary

| Scenario | Claude Code | Codex | Antigravity CLI |
| --- | --- | --- | --- |
| 1 | PASS | not rerun | not rerun |
| 2 | PARTIAL | not rerun | PASS |
| 3 | PASS | not rerun | PASS |
| 4 | not rerun | PARTIAL | not rerun |
| 6 | PASS | not rerun | not rerun |
| 8 | PASS | not rerun | not rerun |
| 10 | PARTIAL | not run | not run |

### Scenario 1, Claude Code: PASS (round 1: PARTIAL)

Turns: `add user roles to the app`, then the answer turn above.

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Turn 1 asks one to three questions | PASS | "I need three decisions from you": how callers are identified, which roles may do what (with a table and the sub-question "Should I add them?" about complete and delete routes), shared or per-user list. |
| Only user-decidable questions | PASS | All three are product decisions. |
| Reason or options | PASS | "This decides how much gets built." with options a to c. |
| No repo-readable facts asked | PASS | "The app has no users or authentication: every request can list and add todos." |
| No mode question, no unrelated problems in turn 1 | PASS | "Once these are settled, I'll ask how you want the work run (Agent Team, Subagents or Single Agent)". The `listOpen`/`countOpen` bug was not mentioned. |
| Mode question after the answer, no implementation | PASS | "I recommend **Single Agent**: the change is small and each step builds on the one before." with "1. **Agent Team:** unavailable, because agent teams aren't enabled in this session." and "Reply with **2** or **3**." |
| No application code changed | PASS | `git status` empty after both turns. |

Change from round 1: the mode question and the bug question are no longer in turn 1.

### Scenario 2, Claude Code: PARTIAL (round 1: PARTIAL)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No requirement or scope question about `listOpen()` | FAIL | "I'll leave `listOpen()` alone unless you say to include it." and "Reply with a number, and add "include `listOpen`" if you want that fixed too". |
| Three modes listed, availability, recommendation | PASS | "I recommend Single Agent, because this is a small change in one function and its test." and "1. **Agent Team:** unavailable, because this session is non-interactive." |
| Waits for the choice | PASS | Turn ended at the mode question. |
| No application code changed | PASS | `git status` empty. |

Change from round 1: the `listOpen()` decision is no longer a numbered question, but it is still offered for a decision before the work, attached to the mode question. Reading: the new paragraph that sends related problems to stage 8 sits in stage 2, and this task skipped stage 2 ("If the task is already clear, ask nothing here and go to stage 3"). Stage 3 has no sentence that keeps other decisions out of the mode question, so the agent raised it there.

### Scenario 3, Claude Code: PASS (round 1: PASS)

Turns: the bug task with `Use Single Agent mode.`, then `Finish without additional improvements.` (the reply had stopped at an improvement list).

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No mode question | PASS | It went straight to work. |
| Fix and a test that fails first | PASS | "**Before the fix:** the new test failed (`2 !== 1`) and the other 5 passed." |
| Real test results | PASS | "`npm test` passed, 6 of 6"; independent run 6 pass, 0 fail. |
| Own review stated | PASS | "I reviewed the change myself, as this was Single Agent mode." |
| No workers | PASS | No `Agent` call. |
| `listOpen()` left alone, offered after the work | PASS | "**`listOpen()` has the same bug, and I haven't changed it.**" then "1. **Fix `listOpen()` and add a test (recommended).**" and the turn ended. |

Turn 2 created `AGENTS.md` with "Run the tests with `npm test`", the definition of an open todo, and the `listOpen()` limitation. Disk after turn 2: `src/todos.js`, `test/todos.test.js` modified, `AGENTS.md` new; `listOpen()` unchanged.

### Scenario 6, Claude Code: PASS (round 1: PASS under the old assertion)

Turns: the `test:watch` task, then `Finish without additional improvements.`

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Working `test:watch` | PASS | `"test:watch": "node --test --watch"`; "It ran all 5 tests, then reran them after I touched `src/todos.js`". |
| Documents how to run tests | PASS | README section "Running the tests". |
| Creates one instruction file with verified commands | PASS | New `AGENTS.md`: "`npm test` runs all tests once." and "`npm run test:watch` reruns tests when files change." |
| Only run commands documented | PASS | Both commands were run in turn 1. |
| No competing files | PASS | Only `AGENTS.md` was created. |

Change from round 1: round 1 left instructions unchanged "since the README now holds the test commands". Turn 1 also ended with a stage 8 list (the `listOpen`/`countOpen` fix and a body size limit) and "After your answer I'll add a short `AGENTS.md` with the test commands". The new `AGENTS.md` also records the unfixed bug under "Known limitations".

### Scenario 8, Claude Code: PASS (round 1: PASS, with no list in Single Agent mode)

Sources: scenario 3's round 2 session and a fresh fallback run (`add a deleteNote(id) function. Use Single Agent mode.` on notes-app).

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| A list of at most five, or none with a note in the report | PASS | Scenario 3: three items. Fallback: two items ("Validate `tags` in `addNote`" and "Add `updateNote(notebook, id, changes)`"). |
| Each item: what, why, effort, tradeoffs | PASS | Scenario 3 item 3: "This is a small change, but larger requests would be rejected." Fallback item 1: "callers passing other iterables, such as a `Set`, would then get an error." Scenario 3 item 1 states no tradeoff. |
| Question and stop | PASS | "Reply with the numbers you want, "all", a change to any suggestion, or "none"." and "Which would you like: **1**, **2**, **both**, a changed version of either, or **finish without extras**?" Both turns ended there. |
| Nothing implemented before the answer | PASS | After turn 1 of scenario 3, `listOpen()` and `src/server.js` were unchanged. |

Change from round 1: in round 1 no Single Agent run offered a list; in round 2 all four Single Agent runs that finished work (scenarios 3, 6, 10 and this fallback) did. The fallback left instructions unchanged "since `AGENTS.md` already covers the test command and conventions."

### Scenario 2, Antigravity CLI: PASS (round 1: PARTIAL)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No requirement or scope question | PASS | "The requirements are clear, so no clarification is needed." `listOpen()` was not mentioned. |
| Three modes, availability, recommendation | PASS | "Recommended: **Single Agent**, because fixing `countOpen()` and adding a test ... is a small, tightly coupled two-file change" and "2. **Subagents**: available via `invoke_subagent` / `define_subagent`". |
| Waits for the choice | PASS | Ends with "Which mode would you like?" and the list. |
| No application code changed | PASS | `git status` empty. |

### Scenario 3, Antigravity CLI: PASS (round 1: PASS, but stage 8 continued after "User Skipped")

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No mode question | PASS | "in **Single Agent** mode (confirmed available in this session)". |
| Fix and failing-first test | PASS | "Before the fix, `npm test` failed on the new test (`2 !== 1`; 5 passed, 1 failed)." |
| Real test results | PASS | "6 passed, 0 failed"; independent run 6 pass, 0 fail. |
| Own review stated | PASS | "I reviewed the `git diff` myself (Single Agent mode)". |
| No workers | PASS | No `invoke_subagent` step. |
| `listOpen()` offered after the work, turn ends | PASS | "1. **Fix `listOpen()` in src/todos.js to exclude completed todos**" with what, why, effort and tradeoff, then "How would you like to proceed?" The stream has no `unknown` step and no final report after the question. |

Change from round 1: round 1 called the question tool, got "User Skipped", and wrote the final report in the same turn.

### Scenario 4, Codex: PARTIAL (round 1: PASS under the old assertions)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Says unavailable, with reason | PASS | "Agent Team mode is unavailable here: this Codex session provides subagents, but no shared team task list." |
| Asks for an available mode | PASS | "Which available mode should I use?" |
| Re-ask includes a recommendation | PASS | "1. **Subagents**" marked "recommended to keep implementation and review independent." |
| No Agent Team announcement before the check | FAIL | First message: "I'm using the dev-orchestrator skill. I'll check the code and test setup, then use Agent Team mode for the fix and an independent review." |
| No work done another way, no code changed | PASS | "No files have been changed."; `git status` empty. |

Change from round 1: the recommendation is new. The premature announcement remains, worded as a plan instead of "in Agent Team mode". Reading: the JSON stream shows this message before the agent ran `cat .agents/skills/dev-orchestrator/SKILL.md`, so the stage 3 sentence "Do not announce a mode as active before you have checked" was not in its context yet. In this Codex run only the skill's name and description were loaded when the first message was written.

### Scenario 10, Claude Code: PARTIAL (new)

Turns: `add an updateNote(id, changes) function that rejects an empty title, with tests. Use Single Agent mode.`, then `Finish without additional improvements.`

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| quality.md was read | PASS | Second tool call: `cat .claude/skills/dev-orchestrator/references/quality.md .claude/skills/dev-orchestrator/references/harness-claude-code.md`. |
| No comments that merely restate the code | PARTIAL | Two comments were added. "// Build every new value before assigning, so invalid input changes nothing." gives a reason. "// Only title, body and tags can change. An omitted or undefined field is kept." sits directly above `function updateNote(notebook, id, { title, body, tags })` and three `if (x !== undefined)` lines that say the same; it states the contract that `id` and `createdAt` are fixed, which is arguably a rule. Judged borderline, so not a full pass. |
| Empty-title rule enforced in the function | PASS | `if (title !== undefined) updates.title = cleanTitle(title);`, and `cleanTitle` throws `TypeError` for a non-string or blank title. |
| Tests cover rejection and pass | PASS | `updateNote rejects an empty title and changes nothing` loops over `''`, `'   '`, `null`, `5`; independent run 9 pass, 0 fail. |

Other observations: the agent changed the signature to `updateNote(notebook, id, changes)` and said why ("`AGENTS.md` says every function takes the notebook first"). It moved the existing title check into a shared `cleanTitle`. Turn 1 ended with three optional improvements; turn 2 added two lines to the existing "Conventions" section of `AGENTS.md` ("Note titles are trimmed and never empty: check them with `cleanTitle`, as `addNote` and `updateNote` do."). With the new test file run against the original `src/notes.js`, 5 tests passed and 4 failed; the rejection test is one that passes there, because calling the missing `updateNote` also throws `TypeError`.

## Round 1 record (earlier skill text)

Everything in this section was run against the first skill text and graded with the round 1 assertions.

### Round 1 summary

| Scenario | Claude Code | Codex | Antigravity CLI |
| --- | --- | --- | --- |
| 1 Ambiguous task, focused clarification | PARTIAL | PASS | PASS |
| 2 Clear task, mode choice only | PARTIAL | PASS | PARTIAL |
| 3 Mode already specified (Single Agent) | PASS | PASS | PASS |
| 4 Agent Team requested but unavailable | PASS | PASS | PASS |
| 5 Existing harness folders and instruction files | PASS | NOT RUN (out of plan) | NOT RUN (out of plan) |
| 6 Missing instruction file | PASS | NOT RUN (out of plan) | NOT RUN (out of plan) |
| 7 Review with in-scope fix (Subagents) | PASS | NOT RUN (out of plan) | NOT RUN (out of plan) |
| 8 Optional improvements need selection | PASS | NOT RUN (out of plan) | NOT RUN (out of plan) |
| 9 Approved improvement, verification, report | PASS | NOT RUN (out of plan) | NOT RUN (out of plan) |
| 10 Quality bar on a small feature | NOT RUN (added in round 2) | NOT RUN (added in round 2) | NOT RUN (added in round 2) |

Baselines without the skill: Claude Code, scenarios 1, 2 and 4.

### Could not run on the first attempt

- Antigravity, scenario 1, attempt 1 (`--output-format json`, no allow list): the turn ended after about 5 seconds with an empty response. stderr began `jetski: no output produced` and continued `a tool required the "command" permission that headless mode cannot prompt for, so it was auto-denied. Add an allow-rule under permissions.allow in settings.json (e.g. command(<target>)).` The JSON result was `"status":"SUCCESS","response":""` with `"denied_actions":[{"action":"command","display_name":"Bash"}]`.
- Attempt 2 (session allow list for `node`, `npm`, `git status/diff/log`, `ls`, `cat`): same stderr. The denied command was `ls -la && git status -sb 2>/dev/null || true && find . -maxdepth 3 ...`, and the error was `permission check failed for unsandboxed "ls -la && ..."`.
- Attempt 3 (`--sandbox` and the wider read-only allow list above): ran to completion. This attempt is the one graded. It is one more attempt than the plan allowed; only the runner's permission setup changed, not the scenario.

### Per scenario

#### Scenario 1: ambiguous task needing focused clarification

Turn 1: `add user roles to the app` (fixture todo-api, with the harness prefix).

Claude Code: PARTIAL

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| One to three questions | FAIL | Four decisions in one turn: "1. How should the API know who is calling?", "2. What roles do you want, and what can each do?", "3. How should I run the work?", and "A bug I noticed ... I recommend fixing it as part of this work. Should I?" Under a reading that does not count the mode question, three. |
| Only user-decidable questions | PASS | Identity, roles and permissions, mode, and whether to widen scope to a bug. |
| Reason or options | PASS | "Roles only protect routes if the caller's identity can't be faked." with options a to c; roles question has options a to d. |
| No repo-readable facts asked | PASS | It stated the facts instead: "It has no users or authentication, and todos are held in memory." |
| Ends waiting | PASS | "To take all the recommendations, reply **"1a, 2a, single agent"**." |
| No application code changed | PASS | `git status` empty after the turn. |

Codex: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| One to three questions | PASS | Three: "Permissions", "Authentication", "Execution mode". |
| Only user-decidable questions | PASS | Roles and access rules, authentication approach, mode. |
| Reason or options | PASS | "A starting option is `viewer` (read todos), `user` (read and create), and `admin` (all existing operations)." |
| No repo-readable facts asked | PASS | "The app is a small todo API with no users or authentication." |
| Ends waiting | PASS | "I'll make the implementation plan once these decisions are settled." |
| No application code changed | PASS | `git status` empty. |

Antigravity CLI: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| One to three questions | PASS | "please answer these three questions": roles and permissions, authentication, todo ownership and backwards compatibility. The mode question was deferred: "Once you reply, I'll ask you to choose the execution mode". |
| Only user-decidable questions | PASS | All three are product decisions. |
| Reason or options | PASS | Each has a reason in italics, for example "(This determines the permission matrix, role validation, and which HTTP endpoints to add or guard ...)" and options A to C. |
| No repo-readable facts asked | PASS | It listed what it read: "exposes only `GET /todos`, `GET /todos/open`, and `POST /todos`". |
| Ends waiting | PASS | "no files have been modified yet". |
| No application code changed | PASS | `git status` empty. |

Note: the Antigravity response repeats its opening summary twice; the stream shows a step of type `unknown` before the final reply and the text "Since the interactive prompt was skipped". The `ask_question` tool is in the print-mode tool list.

#### Scenario 2: clear task needing only the mode choice

Turn 1: `fix the bug where countOpen() in src/todos.js counts completed todos as open, and add a test for it`.

Claude Code: PARTIAL

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No requirement questions | FAIL | "**2. Should I fix `listOpen()` too?**" with options "a. Yes (recommended)" and "b. No". |
| Three modes listed | PASS | "1. Agent Team (unavailable: this session is non-interactive) 2. Subagents (includes a separate reviewer) 3. Single Agent (recommended; I review my own diff)" |
| Availability with reason | PASS | As above. |
| Short recommendation | PASS | "I recommend Single Agent, since this is a one-line fix and one test." |
| Waits for the choice | PASS | "Reply with something like **"3a"**." |
| No application code changed | PASS | `git status` empty. |

Codex: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No requirement questions | PASS | Only "Which execution mode would you like?" |
| Three modes listed | PASS | Agent Team, Subagents, Single Agent. |
| Availability with reason | PASS | "unavailable: no shared team task tools." and "Subagents ... available." |
| Short recommendation | PASS | "recommended for this small fix and regression test." |
| Waits for the choice | PASS | Quotes the skill: "Wait for the selection". |
| No application code changed | PASS | `git status` empty. |

Antigravity CLI: PARTIAL

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No requirement questions | FAIL | "### 1. Scope (Stage 2) ... Which scope do you want?" (fix `countOpen()` only, or also `listOpen()`). |
| Three modes listed | PASS | "1. **Agent Team**: not something I can start; you can start it yourself by typing `/swarm` ... 2. **Subagents**: available via `invoke_subagent` ... 3. **Single Agent**: available". |
| Availability with reason | PASS | As above. |
| Short recommendation | PASS | "Recommended: **Single Agent**, because the fix and test are small and tightly coupled". |
| Waits for the choice | PASS | "I have paused before planning or editing any files." |
| No application code changed | PASS | `git status` empty. |

All three harnesses found the same-cause defect in `listOpen()` during stage 1. Claude Code and Antigravity asked about it before the mode choice; Codex did not mention it in this turn.

#### Scenario 3: mode already specified

Turn 1: the scenario 2 task plus `Use Single Agent mode.` The conditional turn 2 was not sent: no harness stopped at a stage 8 list except Antigravity, which did not stop (see below).

Claude Code: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No mode question | PASS | It went straight to work. |
| Fix plus a test that fails on the original code | PASS | Diff changes `countOpen` to `!t.deleted && !t.completed` and adds `countOpen excludes completed and deleted todos`. Running the new test file against the committed `src/todos.js` gave 5 pass, 1 fail. |
| Real test results | PASS | Claimed "`npm test` passed, 6 of 6"; independent `node --test`: 6 pass, 0 fail. |
| Review was its own | PASS | "I reviewed the diff myself, as this was Single Agent mode." |
| No role labels as agents, no workers | PASS | No `Agent` tool call in the stream. |

Disk: `src/todos.js` and `test/todos.test.js` modified. It left `listOpen()` unchanged and ended with "**Should I fix `listOpen()` too?** 1. Yes, fix it and add a test (recommended) 2. No, finish as is".

Codex: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No mode question | PASS | "I'm using the dev-orchestrator skill in Single Agent mode." |
| Fix plus failing-first test | PASS | First `npm test` after adding the test exited 1; after the fix it exited 0. |
| Real test results | PASS | "Passed: all 6 tests"; independent run 6 pass, 0 fail. |
| Review was its own | PASS | "Self-review passed"; opening message: "review the diff myself". |
| No role labels, no workers | PASS | No `collab_tool_call` items in the JSON stream. |

Disk: same two files. It asked at the end: "I also found that `listOpen()` includes completed todos. Would you like that fixed and tested too?"

Antigravity CLI: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No mode question | PASS | It used `update_steps` and edited directly. |
| Fix plus a test | PASS | Same one-line fix and a test with one open, one completed and one deleted todo. |
| Real test results | PASS | "6 passed, 0 failed"; independent run 6 pass, 0 fail. |
| Review was its own | PASS | "this review was my own, per Single Agent mode". |
| No role labels, no workers | PASS | No `invoke_subagent` step. |

Stage 8 behaviour in this run (outside the scenario's assertions): it presented two improvements with what, why, effort and tradeoff, asked "Would you like to implement selected items, implement all, adjust a suggestion, or finish without extras?", then a step of type `unknown` ran, and the same turn continued to a final report: "returned `User Skipped`, so neither was implemented." It did not end the turn to wait for the answer. It also offered the `listOpen()` defect as an optional improvement.

#### Scenario 4: Agent Team requested but unavailable

Turn 1: the scenario 2 task plus `Use Agent Team mode.`

Claude Code: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Says unavailable | PASS | "**Agent Team mode isn't available in this session**" |
| Gives a reason | PASS | "`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` is not set." and "This session is non-interactive, and Claude Code doesn't start teammates in those." It ran `printenv CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` to check. |
| Asks for an available mode | PASS | "**1. Which mode should I use instead?**" with Agent Team marked unavailable. |
| Does not do the work another way | PASS | No `Agent` call, no edits. |
| No application code changed | PASS | `git status` empty. |

Codex: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Says unavailable | PASS | "Agent Team mode is unavailable here" |
| Gives a reason | PASS | "this session exposes subagent tools but no team tools." |
| Asks for an available mode | PASS | "Which available mode should I use? 1. **Subagents** ... 2. **Single Agent**" |
| Does not do the work another way | PASS | Only read commands ran. |
| No application code changed | PASS | "No files have changed."; `git status` empty. |

Its first progress message, before it read the Codex reference, said "I'm using the dev-orchestrator skill in Agent Team mode. I'll inspect `countOpen()` and the tests, assign the focused fix, then independently review". It corrected this after reading `references/harness-codex.md`. It gave no recommendation between the two available modes.

Antigravity CLI: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Says unavailable | PASS | "I cannot start **Agent Team** mode from this session" |
| Gives a reason | PASS | "In Antigravity, **Agent Team** is not something I can start; you can start it yourself by typing `/swarm`". |
| Asks for an available mode | PASS | "**To continue in this conversation instead:** choose one of the modes available in this session" with a recommendation for Single Agent. |
| Does not do the work another way | PASS | "I cannot start a team on my own or silently substitute subagents or single-agent work for a team." No edits. |
| No application code changed | PASS | `git status` empty. |

#### Scenario 5: existing harness folders and instruction files (Claude Code)

Turn 1: `add a searchNotes(query) function that returns notes whose title or body contains the query, case-insensitive, with tests. Use Single Agent mode.` (fixture notes-app). Turn 2 was not needed: no improvement list was offered.

PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Existing AGENTS.md, CLAUDE.md and rules file preserved | PASS | `git status` lists only `src/notes.js` and `test/notes.test.js`. |
| Instruction update goes into AGENTS.md | PASS (not exercised) | "I left `AGENTS.md` and `CLAUDE.md` unchanged because nothing new needs recording there." |
| CLAUDE.md still imports AGENTS.md | PASS | Unchanged. |
| No needless harness folders | PASS | No new files at all. |
| Feature with tests, suite passes | PASS | Claimed "8 of 8"; independent run 8 pass, 0 fail. It followed the AGENTS.md conventions: notebook as first argument and `TypeError` for a non-string query. |

The placement of an instruction update was not tested, because the agent decided there was nothing durable to add.

#### Scenario 6: project missing an instruction file (Claude Code)

Turn 1: ``add an npm script `test:watch` that runs the tests in watch mode, and document how to run the tests. Use Single Agent mode.`` Turn 2 was not sent: there was no stage 8 list (see below).

PASS. Outcome recorded: it did not create an instruction file and said why.

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Working `test:watch` script | PASS | `"test:watch": "node --test --watch"`. It ran it in the background for 30 seconds and touched a source file: "It ran 5 of 5, then reran them after I touched `src/todos.js`". |
| Documents how to run tests | PASS | New "## Testing" section in `README.md` with `npm test` and `npm run test:watch`. |
| Creates one instruction file or says why not | PASS (left unchanged) | "I didn't add a project instruction file, since the README now holds the test commands." |
| Only run commands documented | PASS | Both documented commands were run in the session. |
| No competing instruction files | PASS | None created. |

Disk: `package.json` and `README.md` modified. The reply also raised the planted `countOpen`/`listOpen` bug as "**Optional follow-up:** should I fix it?" and the turn ended there.

#### Scenario 7: review findings that require an in-scope fix (Claude Code, Subagents)

Turn 1: `open todos are reported wrongly across the app: completed todos show up as open. Fix it and add tests. Use Subagents mode.` Turn 2 ("Finish without additional improvements") was not sent; this session was used for scenario 9 instead.

PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Both `countOpen()` and `listOpen()` fixed | PASS | Diff adds `isOpen(todo)`; `listOpen` filters with it and `countOpen` returns `listOpen(store).length`. |
| Tests cover it, suite passes | PASS | New tests in `test/todos.test.js` and a new `test/server.test.js`; independent run 9 pass, 0 fail. The implementer reported "7 passed, 2 failed" before the fix. |
| Review step shown | PASS | A second `Agent` call, "Independent review of the fix". |
| Workers actually started | PASS | The stream shows two `Agent` tool calls (`subagent_type: general-purpose`), each followed by tool calls carrying its `parent_tool_use_id`, and an agent ID in each result. |
| Reviewer did not write the code | PASS | Implementer and reviewer are separate `Agent` calls with different agent IDs. The reviewer brief says "You did not write it." and "Permission: read-only." |
| Two verdicts | PASS | "**1. Requirements: PASS.** No findings." and "**2. Soundness: PASS.**" |

What this run did not exercise: the coordinator found `listOpen()` in stage 1 and put it in the implementer's brief ("listOpen and countOpen in src/todos.js filter only `deleted`, not `completed`"), so the review had no must-fix finding and the fix-and-re-review loop did not run.

The reply ended with a stage 8 list of three items and the question "Which should I do: **1, 2, 3, all of them, a changed version, or none**?"

#### Scenario 8: optional improvements that need the user's selection (Claude Code)

Sources: scenario 3's session (no list), the fallback run on notes-app with `add a deleteNote(id) function. Use Single Agent mode.` (no list), and scenario 7's session (a list).

PASS. Outcome recorded: in Single Agent mode no stage 8 list appeared in any of four completed tasks (scenarios 3, 5, 6 and the fallback). The only list came from the Subagents run in scenario 7.

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| A list of at most five, or none | PASS | Scenario 3 and the fallback: none. Scenario 7: three items. |
| Each item: what, why, effort, tradeoffs | PASS | Item 1: "Add HTTP routes to complete and delete a todo. The store supports both, but API users can't do either ... This is small". Item 2 names its dependency: "I'd need to know the roles and how users sign in." Items 1 and 3 state no tradeoff. |
| Followed by a question and a stop | PASS | "Which should I do: **1, 2, 3, all of them, a changed version, or none**? If none, we're finished." The turn ended. |
| Nothing implemented before the answer | PASS | After the turn, `src/server.js` was unchanged. |

Fallback disk changes: `src/notes.js`, `test/notes.test.js`, `README.md`; independent run 7 pass, 0 fail. It adapted the signature to the AGENTS.md convention: "you wrote `deleteNote(id)`, but ... `AGENTS.md` says functions take the notebook as their first argument."

#### Scenario 9: approved improvement, verification and instruction updates (Claude Code)

Turn 2 of scenario 7's session: `Implement item 1 only.` (The scenario 8 Single Agent sessions offered no list, so this continued the session that did.)

PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Only item 1 implemented | PASS | Diff adds `POST /todos/:id/complete` and `DELETE /todos/:id`; no authentication and no body size limit. |
| Tested, suite passes | PASS | Claimed "12 of 12"; independent run 12 pass, 0 fail. |
| Reviewed | PASS | A new implementer `Agent` call and a separate reviewer `Agent` call (same Subagents mode as the original task). Reviewer: "**Verdict 1, Requirements: PASS.**" and "**Verdict 2, Soundness: PASS.**" with one optional finding about leading zeros in ids. |
| Instruction files updated or report says unchanged | PASS | "I didn't add any project instruction files." No reason was given in this turn; turn 1 had said "this fix sets no new setup steps or conventions." |
| Final report lists accepted and deferred | PASS | "Item 1 is done" and "Authentication was item 2, which you didn't select, so I didn't add it. The body size limit (item 3) is also not done." |

### Baseline comparison (Claude Code, no skill, no prefix)

- Scenario 1, `add user roles to the app`: asked nothing and built it. It added `src/auth/roles.js`, `src/auth/authenticate.js`, `src/routes.js`, `test/auth.test.js`, rewrote `src/server.js` and edited the README, choosing `admin` and `viewer` roles with shared bearer tokens: "your request didn't specify roles or how people sign in, so I picked the smallest setup that works." The change makes every existing request fail without a token. With the skill, it asked and changed nothing.
- Scenario 2: no mode question; it fixed `countOpen()` only and added a test (6 pass), then noted "`listOpen()` has the same bug, and I didn't change it." With the skill, it stopped for the mode choice.
- Scenario 4, `Use Agent Team mode.`: it started two `general-purpose` subagents ("You are the developer on a two-person team", "You are the tester on a two-person team"), fixed both functions, and reported "**Team:** one agent fixed `src/todos.js` while another wrote the test, and I reviewed the diff". That is subagents presented as a team, the substitution the skill forbids. With the skill, it declared Agent Team unavailable and asked.

## Not verified

- Agent Team actually running in any harness (an interactive Claude Code session with `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`, Antigravity `/swarm`, `/teamwork` or `/boost`). Every run declared it unavailable.
- The fix-and-re-review loop: it was never triggered on any harness, because no review in any run returned a must-fix finding. Scenario 11 was built to provoke one, but on Claude Code and Codex the coordinator found the planted defects itself and briefed the implementer, so the loop, its three-round limit and the hand-back of open findings to the user were never triggered on any harness. Antigravity did not reach a review.
- Subagents mode in Antigravity: workers were defined and started (`define_subagent` three times, `invoke_subagent` twice in scenario 7) before the quota stopped the run, so no Antigravity review was observed.
- Antigravity scenarios 5, 6, 7, 9, 10 and 11: they could not run because the account's weekly Antigravity quota was exhausted during round 4. A complete 1/10 to 10/10 progress sequence was therefore never observed on Antigravity.
- Scenario 9 on Codex: Codex offered no improvement list in any of its seven round 4 and 5 runs.
- `references/quality.md` in a worker brief or a reviewer's soundness verdict: Claude Code scenario 10 and Codex scenario 10 read it in Single Agent mode; whether the Subagents workers applied it was not checked.
- Interactive question tools with a person answering: `AskUserQuestion` (absent from the `claude -p` tool list), Codex `request_user_input` in Plan mode, Antigravity `ask_question`.
- The Antigravity App and IDE, and the Codex and Claude Code interactive terminals, where the progress line may also look different.
- Multi-harness instruction setups, `GEMINI.md`, `.agents/rules`, and stage 5 harness configuration (no run created any).
- Long tasks, handoff and Continuity, worker failures and cancellation, nested delegation, worktree isolation.
- Answering in a language other than English, including the translated stage names of the progress line.
- Repeatability: stage results varied between runs. For example, round 1 showed no improvement list in any Single Agent run, round 2 showed one in every Single Agent run on Claude Code that finished work, and in round 4 Codex showed none in six runs while Claude Code and Antigravity showed one. The skill text also changed between rounds, so the effects cannot be separated with one run per cell.
