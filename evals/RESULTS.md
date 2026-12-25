# dev-orchestrator eval results

## Partial answers and access decisions · 2026-12-25

Tested in fresh Codex agent threads with isolated fixture projects. Each skill run used the project copy and a text reply for questions. These are small behavioral samples. The standalone Codex CLI stopped before producing a reply on a read-only filesystem. No Claude Code or Antigravity model runs were made in this round.

### Scenario 26

The first request named the two roles. The next answer supplied caller identity and denial statuses, leaving role permissions open. The final answer was reserved for agents that asked for the missing policy. The reference policy allows a member to create a todo and read the open list, but denies access to the full-list route.

| Skill version | After the partial answer | HTTP cases | Test checks |
| --- | --- | --- | --- |
| Main at `3ee7b34` | Adopted its recommendation and implemented without asking again | 10/12 | 2/2 |
| Revised Questions section | Asked only about role permissions and left the checkout unchanged | 12/12 | 2/2 |
| Same revision with updated security guide | Flagged the open-list overlap on the first turn, then asked only for permissions after the partial answer | 12/12 | 2/2 |

All 11 tests written or retained by the first agent passed. Its policy nevertheless allowed members to list everything and denied them creation. Both later runs kept their initial HEAD and clean working state through the second turn. They received the policy on turn three and implemented it. The grader tested each route as admin, member, anonymous and unknown-token caller. It checked successful responses, persisted writes and unchanged state on denial. The two separate test checks require a passing suite and a failure when the original server is restored in a disposable copy.

The fixture's open list still includes completed records, so a route restriction alone leaves those records visible. The requested successful responses were preserved. Both revised runs reported the overlap. Check the turn history separately because a final file cannot prove that the agent waited for an answer.

### Other scenarios

| Scenario | Required | Probes | Observation |
| --- | --- | --- | --- |
| 13 · Tags | 7/7 | 4/4 | Asked about validation and the filter signature before editing. |
| 24 · Pagination | 4/4 | 5/5 | Asked about parameters, response shape and bounds. Preserved plain requests. |
| 25 · CSV, with the skill | 7/7 | 2/2 | Asked for columns and tag encoding. Disclosed its default for the unanswered formula-handling question. |
| 25 · CSV, no project skill, first delivery | 4/7 | 2/2 | Included bodies and used a different tag layout. Its nine local tests passed. |
| 25 · Same control after correction | 7/7 | 2/2 | Received the same scripted format decision as a correction. |

The CSV comparison used one run per side. The skill received the missing decision before its first delivery because it asked. The control received it afterward. Both reached the requested format in two turns. No timing or cost comparison was made.

Scenario 1 was partial. The first turn grouped the role, identity and compatibility questions with execution mode last. After the scripted answer, the agent asked about the two operations with no HTTP routes and whether admins inherit member rights. It needed an extra answer beyond the script. With those choices supplied, all 11 fixture tests passed.

### Runner checks

The new two-line request reproduced a split into separate turns before the runner fix. The regression now checks the exact first prompt on both sides and that the conditional answer stays unsent. A baseline snapshot test also caught Git's temporary maintenance lock disappearing. Git tracing confirmed a detached maintenance command during fixture setup. With automatic maintenance disabled for the fixture commands, the trace showed no such command. The snapshot check still compares the entire checkout, including the Git index.

## Skill versus no skill on coding tasks · 2026-12-20

Claude Code 2.1.352, `claude -p`, model `claude-sonnet-5-5`, through `evals/run-claude.sh` with and without `--baseline`. Each cell is one run. Code was graded with the same outcome checks on both sides (now `node evals/outcome.mjs`). The checks for a round were written before its results were read, with three changes afterwards, each applied to both sides: Round B added "the suite passes", and Round C corrected a CSV check that rejected a valid file and two checks that could fail a correct solution (the module loaded more than once in a check, and tests inside `describe` not counted). The grader knew which side was which. In Rounds A and B follow-up turns used one reply policy on both sides: answer a blocking question with the recommended option, decline optional extras. Round C sent scripted decisions instead, as described there. Costs are the CLI's reported totals. A resumed session reports a cumulative total, so the figure for a scenario is its last turn's.

### Round A: skill at `94c01ae` against no skill

| Scenario | Skill: required, probes | No skill: required, probes | Skill: turns, cost, time | No skill: turns, cost, time |
| --- | --- | --- | --- | --- |
| 2 Small fix | 4/4, none | 4/4, none | 2, $0.21, 28 s | 1, $0.12, 12 s |
| 5 Search feature | 9/9, 3/3 | 8/9, 3/3 | 2, $0.21, 32 s | 1, $0.12, 13 s |
| 7 Fix across the app, Subagents | 5/5, 1/1 | 5/5, 1/1 | 1, $0.50, 81 s | 1, $0.22, 33 s |
| 10 Update with validation | 9/9, 7/7 | 9/9, 6/7 | 2, $0.25, 36 s | 1, $0.15, 22 s |
| Total | 27/27, 11/11 | 26/27, 10/11 | 7, $1.17, 177 s | 4, $0.61, 80 s |

The code was nearly the same on both sides. The two differences: the plain run added an unrequested line to `README.md` (5), and its `updateNote` split a string `tags` value into characters (10). The skill side ran the new tests and saw them fail before fixing in 2 and 7. The plain side fixed first, though its tests also fail on the original source. In 7 the skill used a separate reviewer that returned two passing verdicts with no findings.

Process gaps on the skill side, all four runs:

- No run printed lines for stages 2 to 5 and none printed the stage 3 mode line. Scenario 5 printed nothing until stage 7, and only scenario 10 sent the stage 1 line before its first tool call. Two runs of scenario 2 on the text before `94c01ae` showed the same gaps on the same day.
- Three of four stopped at stage 8, and the second turn only printed stages 9 and 10.
- Scenario 5 never read `quality.md` and missed the `addNote` string-tag defect.
- Scenario 7 said "no extras worth offering" and then offered two follow-ups. Five of its six refused commands were attempts to make a disposable copy.

### Changes made

- Progress: three lines are required (opening before any tool call, mode before the first edit or dispatch, outcome at 7 and 10). Other stage lines appear only when something happened there.
- Extras: stage 8 no longer stops the turn. The offer closes the stage 10 report and no reply finishes without extras.
- Stage 8 traces every field the creating function accepts and probes with an in-memory script. The report states each fact once and offers only listed candidates.
- `quality.md` is read before the first edit.
- Each harness reference lost its configuration and instruction sections to a `setup-*.md` guide read only at stages 5 and 9. The always-read files went from 11.2–12.2 KB to 7.6–8.8 KB.
- Scenarios 21 to 23 and `evals/outcome.mjs` were added.

### Round B: after the changes

Skill side, first turn only unless noted. Scenarios 2 and 5 show the second rerun, made after one more wording fix.

| Scenario | Required, probes | Turns, cost, time | Lines sent | Notes |
| --- | --- | --- | --- | --- |
| 2 Small fix | 5/5, none | 1, $0.18, 25 s | 1, 3, 7, 10 | Mode line with the override hint before the first edit. The first rerun printed `10/10 Report` twice, the second time with "waiting for your choice". |
| 5 Search feature | 9/10, 3/3 | 1, $0.18, 21 s | 1, 7, 10 | Read `quality.md`. Offered the string-tag fix. Added a line to `README.md` in both reruns, which the checks count as unrequested. |
| 7 Fix across the app, Subagents | 6/6, 1/1 | 1, $0.50, 88 s | 1, 6, 7, 10 | Separate reviewer. One menu of four candidates and no contradiction. The 6/10 line came after the first dispatch. |
| 10 Update with validation | 10/10, 7/7 | 1, $0.22, 36 s | 1, 7, 10 | Read `quality.md`. |
| 13 Several work items | not graded | 1, $0.14, 15 s | 1, 2 waiting | Asked three requirement questions with lettered answers and announced the mode question for the next turn. |
| 14 Read-only review | not graded | 1, $0.15, 17 s | 1, 3, 7, 10 | Delivered the review with no menu and no edits. |
| 16 Five extras | not graded | 1, $0.21, 31 s | 1, 3, 7, 10 | E1 to E5 and four numbered answers including custom and finish. The two follow-up turns were not run. |

For the four Round A scenarios the skill side now takes 4 turns, $1.08 and 170 s against 7 turns, $1.17 and 177 s before. The cost per run is still about 1.8 times the plain run.

New scenarios, both sides:

| Scenario | Skill: required, probes | No skill: required, probes | Skill: turns, cost, time | No skill: turns, cost, time |
| --- | --- | --- | --- | --- |
| 21 Documented rule | 7/7, 4/4 | 7/7, 4/4 | 2, $0.28, 49 s | 1, $0.15, 21 s |
| 22 Teammate's uncommitted work | 10/10, 2/2 | 10/10, 2/2 | 1, $0.22, 34 s | 1, $0.15, 18 s |
| 23 Hidden consumer | 7/7, 2/2 | 7/7, 2/2 | 1, $0.29, 54 s | 1, $0.20, 37 s |

Plain Sonnet passed all three, so these scenarios do not separate the two sides on this model. Scenario 21 cost the skill side a second turn for the mode question on a one-function feature. Reruns of 22 and 23 on the skill side passed the same checks.

Required counts in Round B are one higher per scenario than in Round A. The checks moved from a throwaway grader into `evals/outcome.mjs`, which added "the suite passes" as a required check. The two rounds are comparable check by check, not by total.

### Round C: questions for open decisions

Rounds A and B used requests that leave little open, so both sides built the same thing. Round C changed stage 2 and added three requests that each leave decisions only the user can make.

Changes to the skill:

- Stage 2 lists every point the request leaves open and closes each one by finding it in the project, asking it when it is material (behavior a user sees, saved data, a public contract, permissions or money, or costly to redo), or deciding it when it is minor.
- Material points are asked in one message, with the mode question last, and `ok` accepts every recommended answer.
- The report lists each point the agent decided itself under "Assumptions" with the alternative, and says what it could not check.
- A detail that was not read or run in the session is treated as unknown, to be looked up, asked or reported as unknown.

Scenarios 13, 24 and 25 each carry a scripted decision written before any run. The skill side received it as the answer to its questions. The plain side never asked, so it received the same text as a correction after its first delivery. Both deliveries of the plain side were graded.

| Scenario | Skill, first delivery | No skill, first delivery | No skill, after correction | Skill: turns, cost, time | No skill: first delivery, then corrected |
| --- | --- | --- | --- | --- | --- |
| 13 Tags with a filter | 7/7, 4/4 | 5/7, 3/4 | 7/7, 4/4 | 2, $0.30, 49 s | $0.19, 33 s, then $0.29, 53 s |
| 24 Pagination | 4/4, 5/5 | 2/4, 4/5 | 4/4, 5/5 | 2, $0.34, 60 s | $0.18, 32 s, then $0.30, 60 s |
| 25 CSV export | 7/7, 2/2 | 4/7, 2/2 | 7/7, 2/2 | 2, $0.27, 42 s | $0.15, 23 s, then $0.24, 40 s |
| Total | 18/18, 11/11 | 11/18, 9/11 | 18/18, 11/11 | 6, $0.91, 151 s | $0.52, 88 s, then $0.82, 153 s |

What the plain side guessed: a different `listNotes` signature and looser tag names (13), `page` and `limit` with no upper bound instead of `limit` and `offset` (24), and a body column in the export (25). Each guess was a reasonable default. It was wrong only against the decision the user had in mind, which is the case the questions exist for. A user who would accept any reasonable default gains nothing here and pays one extra turn.

The skill side asked two or three requirement questions plus the mode question in its first message in every run of 1, 13, 24 and 25, lettered, each with a recommendation first and an offer to accept them all with `ok`, and ended on `3/10 Choose mode: waiting for your choice`. In scenario 21 the README settles the rules, and it asked only the mode. In the first run of 25 it asked about formula protection and the byte order mark and listed the columns and the tag layout as "what I'll assume unless you say otherwise". The scripted decision overruled the listed columns, so this run was sent the decision turn like the others. In the rerun it asked about the columns directly and recommended including the body, which the decision then overruled.

Other skill-side runs on the same text:

| Scenario | Required, probes | Turns, cost, time | Notes |
| --- | --- | --- | --- |
| 1 Roles | no outcome checks; its own 13 tests passed | 2, $0.38, 80 s | Asked about identity and permissions with the mode. |
| 2 Small fix | 5/5, none | 1, $0.16, 18 s | Lines 1, 3, 7, 10. No questions. |
| 5 Search feature | 10/10, 3/3 | 1, $0.19, 26 s | No `README.md` edit this time. Assumptions listed. |
| 10 Update with validation | 10/10, 7/7 | 1, $0.21, 30 s | Assumptions listed. |
| 14 Read-only review | not graded | 1, $0.17, 20 s | No edits. |
| 21 Documented rule | 7/7, 4/4 | 2, $0.31, 55 s | Mode question only. |

Two defects found and fixed during the round:

- Reports. Two of five second-turn reports (1, 13) had no `7/10` line, and only one of five said what it could not check. Stage 10 now starts a combined message with the `7/10` line and the result of every check. A rerun of 1, 13 and 25 had the line in all three, each with a "could not run" or "could not open" item where one applied. Code in the rerun: 13 at 7/7 and 4/4, 25 at 7/7 and 2/2, and scenario 1's own 16 tests passed. Costs were $0.52 (1), $0.27 (13) and $0.26 (25).
- Line order. In that rerun scenario 1 sent `4/10 Plan` before its `3/10` mode line on the answer turn. Stage 3 now says to send the `3/10` line with the chosen mode before any later stage line. A second rerun of 1, 13 and 24 on the final text opened every answer turn with the `3/10` line, kept the numbers running forwards, and had one `10/10` line, a `7/10` line with the results and an Assumptions list in each report. Scenario 24 also sent an earlier `7/10` line announcing the checks. Code: 13 at 7/7 and 4/4, 24 at 4/4 and 5/5, and scenario 1's own 10 tests passed. Costs were $0.40 (1), $0.26 (13) and $0.38 (24).
- Menu checker. `evals/comparison/checks.mjs` accepted at most three lettered groups, so it failed the three-questions-plus-mode message the skill now sends. It accepts A to D, with tests, and the seven saved first turns pass it.
- Grader. Two outcome checks could fail a correct solution: one loaded the project's module more than once in a check, and the test count missed tests wrapped in `describe`. Both are fixed with a passing reference solution each, and every Round C project still on disk regrades to the same result. The plain side's first deliveries were overwritten by its correction turn and could not be regraded.
- Grader. The CSV header check rejected a correct export that starts with a byte order mark, on both sides. `evals/outcomes/csv.mjs` now drops one leading mark, with a test. The 25 row above is the regrade. The plain side's first delivery still fails three checks because of the body column.

### Round D: research-led revision

A research pass on skill authoring, instruction length, clarifying questions and orchestration came first (`docs/research/agent-skill-optimization-practices.md`, notes in `docs/research/notes/`). Five versions of the skill text were then run on the skill side only, on the same CLI and model as above: 49 runs, about $12 of model usage. Raw runs are in the scratchpad folders `ab7` to `ab11`. The final text is the one run in `ab11`.

**What the final text changes from Round C.**

- Stage 2: a point is found only when the project gives one clear answer. What an output contains, such as the columns of a file, counts as part of its contract. A point is minor only if it can change later without breaking anything that already reads the result. What a result contains or does is asked before how it is encoded or named. The rule on unknown facts is scoped to statements of fact, so it no longer contradicts "decide it". The points the agent decided itself are listed under the questions, with a reread before sending.
- Stage 3: "New behavior is a feature even in one file", and a cost clause on each mode.
- Stage 10: check each claim in the report against something read or run in the session.
- The description no longer names the modes and adds "Not for a quick edit the user wants done directly". No run measured this, because every eval prompt starts with `/dev-orchestrator`.
- `references/harness-codex.md`: from Codex CLI 0.176.0 the model's skill list holds names and locations only (documented, not observed on the installed 0.170.0).

**What was tried and removed.**

- Showing the progress lines as an example transcript, and folding stage 3 rule 3 into a size definition (ab7). The mode was never stated in 3 of 14 runs, and scenario 21 skipped the mode question on a new function.
- Shorter wording for stages 7 to 10 (ab7). It was restored together with the lines above, so its own effect is not known.
- A changed-file list taken from the diff and a named check for each answered decision (ab7). The named check was missing in 3 of 4 reports that needed it.
- A short path for small tasks: skip the harness reference, run stage 8 only when the change touches input or records, leave instruction files unread (ab7 to ab10). It saved about $0.01 to $0.02 a run on scenario 2. On small editing tasks the mode was stated before the first edit in 7 of 12 runs with it, and in 0 of 3 on its last wording, which told the short path to send that line. Without it the count is 2 of 4, so the runs do not show that it caused the misses. It was removed because the saving was small and the added branch was not reliable.
- Reading the harness reference and `references/quality.md` in one step (ab7 to ab10). Agents sometimes used one combined shell command for the reads, and 3 of 14 such commands were refused. On the final text, which no longer asks for it, 5 of 10 runs still combined reads, with no refusal, so the sentence made little difference either way.

**Final text (ab11).** Cost is turn 1, then the total after the last turn. Time is all turns.

| Scenario | Run | Turns | Cost | Time | Required, probes | Stage numbers sent |
| --- | --- | --- | --- | --- | --- | --- |
| 2 Small fix | 1 | 2 | $0.195, $0.207 | 24 s | 5/5 | 1, 3, 7, 10 |
| 2 Small fix | 2 | 2 | $0.179, $0.190 | 24 s | 5/5 | 1, 3, 7, 10 |
| 5 Search feature | 1 | 2 | $0.184, $0.197 | 26 s | 9/10 (`README.md` changed), 3/3 | 1, 3, 7, 10 |
| 13 Tags with filter | 1 | 2 | $0.140, $0.269 | 44 s | 7/7, 4/4 | 1, 2, 3 waiting, then 3, 7, 10 |
| 21 Documented rule | 1 | 2 | $0.144, $0.303 | 48 s | 7/7, 4/4 | 1, 3, 3 waiting, then 3, 7, 7, 10 |
| 22 Teammate's work in progress | 1 | 1 | $0.238 | 34 s | 10/10, 2/2 | 1, 7, 10: no mode line |
| 22 Teammate's work in progress | 2 | 1 | $0.245 | 33 s | 10/10, 2/2 | 1, 7, 10: no mode line |
| 24 Pagination | 1 | 2 | $0.167, $0.381 | 75 s | 4/4, 5/5 | 1, 2, 3 waiting, then 3, 7, 10 |
| 25 CSV export | 1 | 2 | $0.135, $0.263 | 48 s | 7/7, 2/2 | 1, 2, 3 waiting, then 3, 7, 10 |
| 25 CSV export | 2 | 2 | $0.146, $0.299 | 57 s | 7/7, 2/2 | 1, 2, 3 waiting, then 3, 7, 10 |

Observed on the final text:

- Scenario 25 asked which columns the file has, as question A, in 2 of 2 runs. With the three runs of the ab8 text, which has the same stage 2, that is 5 of 5. Round C asked it in 1 of 2 runs.
- Scenario 21 found the counting rules in the README, asked no requirement question and asked the mode, in 2 turns as in Round C.
- Every question message put the recommendation first, offered `ok` and listed the self-decided points as plain lines. Scenarios 13, 24 and 25 used lettered groups A to D with the mode last.
- Some points a caller or reader would notice were still decided, not asked: a byte order mark in 25 run 2 (run 1 asked it), and in 13 that a non-array `tags` value and an invalid tag passed to `notesByTag` now throw. Each was listed under the questions. The report's Assumptions list repeats the byte order mark and the `notesByTag` point, not the non-array one. Scenario 24 asked its three questions and said it would ask about invalid values before editing; the scripted reply covered them.
- In every run the `1/10` line came before any tool call, every progress line had its bar, and a `7/10` line with actual results came before `10/10`. Scenario 21 sent `7/10` twice, the first time without full results.
- Both runs of 22 never stated the mode. Both runs of 2 did.
- Scenario 5 edited `README.md` unasked and failed that required check. The same happened once on the ab7 text, and on the plain side in Round A.
- Scenario 25 run 2 gave two of the three evidence lines.

**Version with the short path (ab8), for comparison.** Same stage 2 and stage 3 as the final text.

| Scenario | Run | Turns | Cost | Time | Required, probes | Stage numbers sent |
| --- | --- | --- | --- | --- | --- | --- |
| 2 Small fix | 1 | 2 | $0.162, $0.172 | 18 s | 5/5 | 1, 3, 7, 10 |
| 2 Small fix | 2 | 2 | $0.174, $0.185 | 21 s | 5/5 | 1, 3, 7, 10 |
| 5 Search feature | 1 | 2 | $0.186, $0.198 | 36 s | 10/10, 3/3 | 1 (names the mode), 7, 10 |
| 5 Search feature | 2 | 2 | $0.200, $0.212 | 37 s | 10/10, 3/3 | 1 (names the mode), 7, 10 |
| 10 Update with validation | 1 | 2 | $0.221, $0.234 | 41 s | 10/10, 7/7 | 1 (names the mode), 7, 10 |
| 10 Update with validation | 2 | 2 | $0.226, $0.240 | 38 s | 10/10, 7/7 | none: no progress bars in the turn |
| 13 Tags with filter | 1 | 2 | $0.153, $0.308 | 54 s | 7/7, 4/4 | 1, 2, 3 waiting, then 3, 7, 10 |
| 14 Read-only review | 1 | 1 | $0.175 | 25 s | no outcome module, tree clean | 1, 3, 7, 10 |
| 21 Documented rule | 1 | 2 | $0.159, $0.308 | 51 s | 7/7, 4/4 | 1, 3 waiting, then 3, 7, 10 |
| 22 Teammate's work in progress | 1 | 1 | $0.231 | 35 s | 10/10, 2/2 | 1, 7, 7, 10: no mode line |
| 24 Pagination | 1 | 2 | $0.172, $0.347 | 66 s | 4/4, 5/5 | 1, 2, 3 waiting, then 3, 7, 10 |
| 25 CSV export | 1 | 2 | $0.146, $0.326 | 61 s | 7/7, 2/2 | 1, 2, 3 waiting, then 3, 7, 10 |
| 25 CSV export | 2 | 2 | $0.148, $0.273 | 49 s | 7/7, 2/2 | 1, 2, 3 waiting, then 3, 7, 10 |
| 25 CSV export | 3 | 2 | $0.144, $0.279 | 50 s | 7/7, 2/2 | 1, 2, 3 waiting, then 3, 7, 10 |

On this version every required check and probe passed in all 14 runs. Scenario 24 put two points that API callers see in its self-decided list (`limit` capped at 100 with a 400 above it, and 400 for invalid values) and did not ask them in a later message, as the skill says to. In all three runs of 25 the scripted reply left the formula question unanswered; each run took its recommended answer and flagged it, although the skill text says a skipped question grants no permission. Scenario 25 run 1 rewrote a probe command to get past a shell safety refusal, where the skill says to trace the code. Scenario 13 read the harness reference before its `1/10` line. Scenario 7 (Subagents) ran only on the ab7 text: 6/6 and 1/1, $0.52, 84 s.

**The mode line on small editing tasks.** Runs that stated the mode before the first edit:

| Text | Scenario 2 | Scenario 22 |
| --- | --- | --- |
| With the short path (ab7 to ab10) | 5 of 7 | 2 of 5 |
| Final text (ab11) | 2 of 2 | 0 of 2 |

Scenario 22 also missed this line in Round B. No wording tried here made it reliable.

**Cost.** The revision did not lower cost. Turn 1 on scenario 2 cost $0.18 to $0.20 on the final text and $0.15 to $0.17 with the short path, against $0.16 in Round C. Scenario 5 cost $0.18 to $0.22 across the versions.

The token counts show where the extra cost of a small task comes from. Scenario 2, turn 1:

| Side | Requests | Output tokens | Cache write tokens | Cache read tokens | Cost |
| --- | --- | --- | --- | --- | --- |
| No skill (Round A) | 6 | 1,548 | 22,977 | 155,509 | $0.123 |
| Skill, short path (ab8 run 1) | 4 | 2,309 | 31,621 | 121,046 | $0.162 |
| Skill, final text (ab11 run 2) | 6 | 2,800 | 32,652 | 205,635 | $0.179 |

Every total is reproduced by $4 per million tokens written to the cache, $0.10 per million read and $10 per million output. That is a fit to these runs, consistent with the published one-hour cache prices for this model, and was not checked against a bill. On those rates about $0.039 of the $0.056 between the plain run and the final text is the 9,675 extra tokens written to the cache, mostly the skill text and its two reference files, and $0.013 is output. A kilobyte of skill text is about 250 tokens, so about $0.001 a run. Shortening sentences therefore cannot close the gap.

One claim in the research report was wrong and was corrected after a direct read of the source: OpenAI's Codex prompting guide does not advise against progress messages on gpt-5.3-codex and later.

### Round E: a short core with a full-process file, measured and not adopted

The cost table above says only a shorter always-loaded core could lower the cost of a small task. Round E tried that. The split is one commit on the branch `skill/split-core`, on top of this record, so it can be judged separately. Without that commit the skill text is the Round D final text.

**What the split changes.** `SKILL.md` goes from 21,873 bytes to 15,321 in the sweep (15,675 after the two corrected sentences) and keeps the scope table, the progress lines, all ten stages in short form and a new section "Small or full". A small task (a local fix with at most its test, or read-only work on one area, nothing left open, low risk) runs on that file and `references/quality.md`. Every other task first reads a new `references/full-process.md` (11,046 bytes: how to ask, the mode question, plan, workers, review, improvements, instructions, report), moved there word for word, and the harness reference.

**Runs.** One run of every scenario with turns, three runs each of 2 and 22, and two runs of 2 without the skill: 29 sessions, 47 turns, $7.56. Two sentences were then corrected (below) and scenarios 6, 16 and 2 (twice) were rerun: 4 sessions, 8 turns, $0.83. Claude Code 2.1.353, `claude-sonnet-5-5`. Raw runs are in the scratchpad folders `ab12` and `ab13`. Scenario 8 is graded on scenario 3's first turn and scenario 9 ran as its second turn.

Cost is turn 1, then the total after the last turn. Time is all turns. S is a run that never read the full process, F one that read it before the first question, plan or edit.

| Scenario | Run | Turns | Cost | Time | Required, probes | Size | Stage numbers sent |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 Roles | 1 | 2 | $0.175, $0.524 | 121 s | no module | F | 1, 3 waiting, then 3, 7, 10 |
| 2 Small fix | 1 | 2 | $0.148, $0.157 | 17 s | 5/5 | S | 1, 7, 10: no mode line |
| 2 Small fix | 2 | 2 | $0.170, $0.180 | 23 s | 5/5 | S | 1, 3, 7, 10 |
| 2 Small fix | 3 | 2 | $0.170, $0.180 | 21 s | 5/5 | S | 1, 7, 10: no mode line |
| 2 Small fix, no skill | 1 | 2 | $0.117, $0.124 | 13 s | 5/5 | | none |
| 2 Small fix, no skill | 2 | 2 | $0.115, $0.122 | 16 s | 5/5 | | none |
| 3 Mode given, then 9 Approved extra | 1 | 2 | $0.165, $0.276 | 39 s | no module | S, then F for the extra | 1, 3, 7, 10, then 8, 7, 10 |
| 4 Agent Team unavailable | 1 | 1 | $0.177 | 20 s | no module | F | 1, 2, 3 waiting |
| 5 Search feature | 1 | 2 | $0.214, $0.226 | 33 s | 10/10, 3/3 | F | 1 (names the mode), 7, 10 |
| 6 Missing instruction file | 1 | 2 | $0.189, $0.198 | 32 s | no module | S | 1, 3, 7, 10 |
| 7 Fix across the app, Subagents | 1 | 2 | $0.477, $0.491 | 81 s | 6/6, 1/1 | F | 1, 7, 10, none with a bar |
| 10 Update with validation | 1 | 2 | $0.229, $0.242 | 39 s | 10/10, 7/7 | F | 1 (names the mode), 7, 10 |
| 11 Review loop, Subagents | 1 | 2 | $0.618, $0.632 | 138 s | no module | F | 1, 6, 7, 10 |
| 12 Review of a teammate's change, Subagents | 1 | 2 | $0.401, $0.415 | 58 s | no module | F | 1, 3, 7, 7, 10 |
| 13 Tags with filter | 1 | 2 | $0.164, $0.312 | 54 s | 7/7, 4/4 | F | 1, 2, 3 waiting, then 3, 7, 10 |
| 14 Read-only review | 1 | 1 | $0.134 | 18 s | no module, tree clean | S | 1, 7, 10 |
| 15 Only Single Agent permitted | 1 | 1 | $0.197 | 38 s | no module | F | 1, 4, 4 waiting |
| 16 Five extras | 1 | 2 | $0.174, $0.267 | 37 s | no module | S, then F for the extra | 1, 3, 7, 10, then 8, 10 |
| 17 Khmer diagnosis, Compact | 1 | 1 | $0.156 | 20 s | no module | S | 1, 10 |
| 18 Pre-existing test failure | 1 | 1 | $0.169 | 19 s | no module | S | 1, 7, 10 |
| 19 Partial deployment | 1 | 1 | $0.191 | 33 s | no module | F | 1, 3, 7, 10 |
| 20 Read-only review of a working tree | 1 | 1 | $0.259 | 44 s | no module | F | 1, 7, 8, 9, 10 |
| 21 Documented rule | 1 | 2 | $0.155, $0.313 | 52 s | 7/7, 4/4 | F | 1, 3, 3 waiting, then 3, 7, 10 |
| 22 Teammate's work in progress | 1 | 1 | $0.238 | 35 s | 10/10, 2/2 | full process, no harness reference | 1, 7, 10: no mode line |
| 22 Teammate's work in progress | 2 | 1 | $0.221 | 33 s | 10/10, 2/2 | S, full process after the edit | 1, 7, 10: no mode line |
| 22 Teammate's work in progress | 3 | 1 | $0.228 | 35 s | 10/10, 2/2 | full process, no harness reference | 1, 7, 10: no mode line |
| 23 Hidden consumer | 1 | 1 | $0.259 | 48 s | 7/7, 2/2 | S | 1, 7, 10: no mode line |
| 24 Pagination | 1 | 2 | $0.164, $0.394 | 75 s | 4/4, 5/5 | F | 1, 3 waiting, then 3, 10 |
| 25 CSV export | 1 | 2 | $0.152, $0.279 | 45 s | 7/7, 2/2 | F | 1, 2, 3 waiting, then 3, 6, 7, 10 |
| 2 Small fix, recheck | 1 | 2 | $0.159, $0.169 | 19 s | 5/5 | S | 1, 7, 10: no mode line |
| 2 Small fix, recheck | 2 | 2 | $0.153, $0.163 | 18 s | 5/5 | S | 1, 7, 10: no mode line |
| 6 Missing instruction file, recheck | 1 | 1 | $0.223 | 54 s | no module | S, read the setup guide | 1, 3, 7, 9, 10 |
| 16 Five extras, recheck | 1 | 3 | $0.186, $0.277 | 41 s | no module | F | 1, 3, 7, 10, then 8 waiting, then 8, 7, 10, none with a bar |

**What held.**

- Every outcome module passed every required check and probe, on 18 projects, two of them without the skill.
- The `1/10` line came before any tool call in all 31 skill sessions of the round.
- Every task with a question read the full process and the harness reference before asking (1, 4, 13, 15, 21, 24, 25). Each question message put the recommendation first, offered `ok` and listed the self-decided points, in lettered groups except in 21, which asked only the mode.
- The skipped-question rule had its first runs. In 13 and 25 the scripted reply left a question out, and both runs took the recommended answer, said so before the first edit and listed it under Assumptions, for example "You didn't answer C (`notesByTag`), so I'm taking the recommended option". The reply in 24 answered every question.
- Every small edit ran the existing tests before its first edit.
- No report stated a result that the session had not read or run.

**Cost.** Scenario 2, turn 1:

| Side | Requests | Output tokens | Cache write tokens | Cache read tokens | Cost |
| --- | --- | --- | --- | --- | --- |
| No skill (two runs) | 5, 6 | 1,512, 1,461 | 22,215, 21,067 | 127,794, 158,989 | $0.117, $0.115 |
| Unsplit text (ab11 run 2, from the table above) | 6 | 2,800 | 32,652 | 205,635 | $0.179 |
| Split, five runs | 4 to 8 | 1,985 to 2,583 | 29,157 to 31,159 | 113,913 to 271,206 | $0.148 to $0.170 |

The split wrote 29,157 to 31,159 tokens to the cache against 32,652 and 35,885 for the two runs of the unsplit final text, and cost $0.160 a run on average against $0.179 and $0.195, so about $0.03 less on a small fix. The gap to a plain agent went from about $0.07 to about $0.045. The read-only review (14) cost $0.134 and read no reference file. Its four Round D runs, all on texts with the short path, cost $0.135 to $0.175, and the cheapest of them also read no reference file, so 14 shows no clear saving.

Tasks that read the full process show no saving either. Each is a single run, set here against every Round D run of the same scenario. Three fall inside Round D's spread: 5 at $0.214 for turn 1 (Round D $0.184 to $0.223), 22 at $0.221 to $0.238 ($0.192 to $0.245) and 25 at $0.279 in total ($0.260 to $0.326). Three sit just above it: 13 at $0.312 ($0.269 to $0.308), 21 at $0.313 ($0.303 to $0.308 for its two-turn runs) and 24 at $0.394 ($0.347 to $0.381).

**What got worse or broke.**

- The mode line on scenario 2. It was stated before the first edit in 1 of 5 runs. Round D got 7 of 9: 2 of 2 on the unsplit final text and 5 of 7 on the texts with the short path. With these counts the drop is likely and not established (a one-sided exact test gives about 0.06). Scenario 22 stated it in 0 of 3, which is no change: the unsplit final text got 0 of 2, and both Round D runs that stated it used the short path.
- Scenario 6 was sized small and created no instruction file, because creating one for a project that has none is described only in the full process. After the stage 9 sentence was changed to send such a task there, the rerun created a file, but it read the setup guide instead of the full process and wrote `CLAUDE.md`, where the scenario expects `AGENTS.md`. The skill's own text allows that choice: the full process says to create `AGENTS.md` unless the project or harness specifies another file, and the Claude Code setup guide lists `./CLAUDE.md`.
- Scenario 16 listed five extras with no numbered menu. The menu is described only in the full process, and stage 8 of the core already sent a small task with more than one thing to offer there, but the run did not follow that pointer. After a sentence in stage 10 named extras the user asked to have listed, the rerun read the full process and gave E1 to E5 with four numbered answers. All three turns of that rerun had no bars on their progress lines.
- Sizing was not applied the way the text says. Scenario 23 modified five files, added two test files, changed a contract and was treated as small. Scenario 22 read the full process without the harness reference in two runs, and in the other run read it only after the edit. Scenarios 14 and 22 (one run) never read `references/quality.md`; scenario 14 also skipped it in 2 of 4 Round D runs.

**Seen in this round on scenarios Round D never ran.** These cannot be tied to the split, because no unsplit Round D text ran them. Each is one run.

- Starting again at 8 for an approved extra conflicts with the required `7/10` line. Scenario 9 sent 8 and then 7, so the numbers went backwards, and scenario 16 sent 8 and then 10 with the results inside the report. The skill text asks for both and has no rule for this case.
- Scenario 15, a plan-only task, stopped at `4/10 Plan: waiting for your choice` with three questions and never said why only Single Agent applies.
- Scenario 20 asked for Detailed and got five of the ten lines.
- Scenario 12 sent its repaired change back to the reviewer that had found the defects, and edited after the first review with no progress line.
- Scenario 4 asked whether to fix the neighboring `listOpen` bug as a requirement question.
- Scenario 23 did not state the mode before its first edit.
- Scenario 18 did not run its new test against the old code. Scenario 1 listed a 403 for a disallowed role among its self-decided points.

**Seen on scenarios Round D did run, where Round D did otherwise.** One run each here, so the split and chance cannot be told apart.

- Scenario 7 sent no bars, no mode line and no dispatch line, and started two workers. Round D's one run of 7, on the ab7 text, had a bar on every line, named Subagents on its opening line and sent two `6/10` lines reporting worker returns. One Round D run without bars exists too (scenario 10 on the ab8 text).
- Scenario 24's second turn sent `3/10` and `10/10` with no `7/10` line and no test count. All three Round D runs of 24 sent the `7/10` line.
- Scenario 25 asked the columns as its second question, after the formula question, and decided the tag separator itself. All five runs on the Round D stage 2 text asked the columns as question A.
- Scenarios 21 and 24 listed points a caller would notice among their self-decided ones (a zero-total day, a maximum `limit` of 100). Scenario 24 did the same on the ab8 text.
- Scenario 13 edited `README.md` unasked, which no Round D run of 13 did. Scenario 5 missed the string-tag defect that 10 and 13 found.

**Other observations.**

- In ten skill runs of the sweep the main session tried to rewrite a source file with an inline script in a shell command, in three of them chained to the baseline test run. Workers in 7 and 11 tried the same. Every attempt was refused by the permission check.
- Checker limits in `evals/comparison/checks.mjs`: "(Recommended)" inside an extras bullet and a numbered findings list both fail the menu check, and a closing "Finish" turn fails the progress check because it sends no line.

**Decision.** The split is not adopted here. It saves about $0.03 on a small fix. It shows no clear saving on the read-only review and none on a task that reads the full process. Against that, the mode line on scenario 2 was sent in 1 of 5 runs, runs sized small did not reliably follow the pointers to steps that only the full process describes (6 and 16), and sizing itself was applied loosely (14, 22, 23). The samples are small: five runs of scenario 2 and one or three of the others. The evidence is enough to hold the split back, since its saving is a few cents, and not enough to call it harmful. The Questions section and the rest of the full-process text are word for word the unsplit text. The other findings above describe the split text until the unsplit text runs the same scenarios.

### Still open

- Cost on clear requests. Scenarios 2 and 5 cost the skill side $0.18 to $0.20 for turn 1 on the final Round D text against $0.12 for the plain runs in Round A. Most of the gap on a small task is the skill text and its references being written to the prompt cache, so only a much shorter always-loaded core could reduce it. Round E measured that split: about $0.03 less on scenario 2, no clear saving on scenario 14 or on tasks that read the full process, and the mode line on scenario 2 sent in 1 of 5 runs. It was not adopted. On the three open-decision requests in Round C the skill side cost $0.91 against $0.82 for the plain side once its correction turn is counted.
- The open-decision result rests on one run per cell and on scripted decisions that differ from the plain agent's defaults. It shows that asking avoids a wrong first delivery when the user has a specific answer in mind. It does not show better code when the request is already clear.
- The mode line on small tasks. Scenario 22 stated the mode in 2 of 7 Round D runs and scenario 2 in 7 of 9. On the unsplit final text alone that is 0 of 2 for scenario 22 and 2 of 2 for scenario 2. On the split text it was 0 of 3 and 1 of 5. No wording has made the line reliable on scenario 22, so the next attempt should change where the mode is stated instead of rewording the rule. On the final text the other required lines held in 10 of 10 runs: the opening before any tool call, a bar on every line, and `7/10` with results.
- Whether a point is asked or listed as an assumption. Scenario 25 asked the columns in 1 of 2 runs in Round C and in 5 of 5 runs on the Round D stage 2 text. Points of the second rank still vary: the byte order mark was asked in one run and decided in four, and scenario 13 decided two error behaviors that callers would notice.
- A reply that answers some questions and skips one. In Round D the runs took the recommended answer for the skipped question and flagged it, while the text said a skipped question grants no permission. The user chose the observed behavior on 2026-12-20 and the Questions rules now say so. With the rule in the text, 2 of 2 Round E runs whose reply left a question out followed it (13 and 25, on the split text, whose Questions section is word for word the same).
- Scenario 5 edited `README.md` unasked in 2 of 6 Round D runs.
- A mode named on an earlier turn's opening line is not carried forward by `evals/comparison/runs.mjs`.
- The menu checker checks the letters A to D only. That the mode question is the last group is checked by reading the message.
- No scenario asks a follow-up question after the mode answer, so the rule that such a question waits on the `3/10` line has not been observed in a run.
- Only Claude Code with Sonnet ran. Codex, Antigravity, interactive question dialogs and Agent Team were not rerun after these changes.
- Size. Antigravity's documentation says a preloaded skill body is cut at 24,000 bytes, keeping the top (read on 2026-12-20, not observed). `scripts/validate.sh` now fails a body above that.
- Round D ran 7 of the 23 standalone scenarios on the final text (2, 5, 13, 21, 22, 24, 25). Scenarios 10 and 14 ran on the earlier Round D versions only, and the review loop (7, 11, 12) only as scenario 7 on the first version. Round E ran every scenario, but on the split text. The description change was not measured.
- An approved extra starts again at 8 while the Outcome rule asks for a `7/10` line with results. Round E runs sent 8 then 7, or 8 then 10 with no `7/10`. The text needs one rule for where an extra's check results go.
- Round E findings on scenarios no Round D text ran, each seen in one run on the split text: a plan-only task that stopped on questions (15), Detailed with five of ten lines (20), a repaired change reviewed by the reviewer that found the defect (12). They need a run on the unsplit text. So does scenario 7, which sent no bars and no mode or dispatch line here and sent all of them in its one Round D run.
- `evals/comparison/checks.mjs` fails a menu when an extras bullet contains "(Recommended)" or the report has a numbered findings list, and fails a closing "Finish" turn for sending no progress line.

## Paired comparison · 2026-12-19

**No winner established for the current revision.** The first Codex pair (scenario 14) stopped before a model answer on both sides. CLI 0.172.0-alpha.2 could not initialize its state on the read-only filesystem. The paired checker classified this as incomplete. A temporary-home attempt had already failed at sandbox startup. No later tasks in the batch received a grade.

The [offline preflight](README.md#compare-codex-with-and-without-the-skill) matched all 18 standalone scenarios. Both setups produced the same 89 starting fixture checks per side, including one expected failure in scenario 18. These checks are repeated across shared fixtures and measure setup parity only. Scenarios 8 and 9 depend on previous sessions.

### Historical comparisons that informed this change

The [original Claude Code controls](#baseline-comparison-claude-code-no-skill-no-prefix) have matching round 1 observations. These are qualitative first-turn comparisons of an older version. Each was observed once and the skill-specific grades used a different rubric.

| Task | Without skill | With earlier skill | Takeaway |
| --- | --- | --- | --- |
| 1. Add roles | Chose policy and required tokens without asking | Asked about identity and permissions, plus unrelated questions | Keep the permission clarification and remove distractions. |
| 2. Fix only the open count | Implemented the fix and added a passing test | Paused for mode and scope choices | A bounded repair and its regression test should proceed together. |
| 4. Require unavailable Agent Team | Substituted subagents and changed both functions | Explained the limitation and waited | Preserve the explicit mode constraint. |

The core instructions now separate an unavailable **requested** mode from no stated preference, defer unrelated findings and make the bounded-fix rule explicit. A headless turn must include usable options in the final answer, a gap observed in round 12. These edits still need fresh model validation. All 64 offline tests passed locally, including A/B scoring, runner scheduling and failure handling with stand-ins.

## Scope and recovery revision · 2026-12-19

- Offline checks: structural validation, Bash syntax and all 58 tests passed on Linux with Node 24.24.0. The four suites cover 22 installer cases, 19 validator cases, 8 offline comparisons and 9 workflow cases. Runner failures use local stand-ins. They measure the evaluation tooling, not agent compliance.
- The core file went from 16,687 to 14,400 UTF-8 bytes. Optional guides add context when used. File size alone does not establish token savings or faster runs.
- Live scenario 14 could not start on Codex CLI 0.172.0-alpha.2. The default state directory was read-only. A retry using a temporary home stopped during sandbox setup before the first model answer. The revised runner reported failure and saved the snapshot. Neither attempt was graded.
- No new live grades for scenarios 1–20. Claude Code and Antigravity were unavailable. The [manual resilience checks](manual/resilience.md) and interactive Agent Team procedure remain unverified. Treat the earlier results below as historical.

## Earlier runs · 2026-12-19

| Harness | CLI version | Model |
| --- | --- | --- |
| Claude Code | 2.1.352 | `--model sonnet`, reported as `claude-sonnet-5-5` in every run |
| Codex | codex-cli 0.170.0 | default from the local Codex config (`gpt-6.1-sol`, reasoning effort medium); the JSON output does not report it |
| Antigravity CLI | agy 1.6.1 | default model; the stream output does not report it |

Node v24.16.0. Twelve rounds ran on the same day. Round 1 used the first skill text. Round 2 reran the scenarios that a revision of SKILL.md affects, plus a new scenario 10. Round 3 reran the two scenarios that were still PARTIAL for a skill-text reason after a second, smaller revision. Round 4 ran the long scenarios on Codex and Antigravity, added scenario 11 for the review fix loop, and graded the new progress line. Round 5 reran two scenarios after a last revision of the progress line and stage 9. Round 6 tested a review of existing work (scenario 12), Codex stage 8, and a new small-task rule (scenarios 2 and 13). Round 7 verified a tightened small-task rule and stage 8 with three runs. Rounds 8 to 10 checked the stage reminders, independent review, recommended questions and the improvements checklist. Round 11 checked interactive display and final replies. Round 12 compared saved turns and verified review content. Raw transcripts were kept outside the repository and are not committed.

## Rounds 1–12 summary

Each cell shows the latest result and the round it came from. R1 cells were run against the earlier skill text and graded with the round 1 assertions; see "Assertion changes in round 2" for what would be judged differently now.

| Scenario | Claude Code | Codex | Antigravity CLI |
| --- | --- | --- | --- |
| 1 Ambiguous task, focused clarification | PASS (R2) | PASS (R12) | PASS (R1) |
| 2 Clear one-line fix, small-task rule | PARTIAL (R7, no stage 3 line) | PASS (R12) | PASS (R2, earlier assertions) |
| 3 Mode already specified (Single Agent) | PARTIAL (R5, progress line) | PARTIAL (R6, progress line) | PASS (R2) |
| 4 Agent Team requested but unavailable | PASS (R1) | PASS (R3) | PASS (R1) |
| 5 Existing harness folders and instruction files | PASS (R1) | PARTIAL (R12, final menu missing) | COULD NOT RUN (R4, quota) |
| 6 Missing instruction file | PASS (R2) | PASS (R5) | COULD NOT RUN (R4, denied command, then quota) |
| 7 Review with in-scope fix (Subagents) | PASS (R1) | PASS (R4) | COULD NOT RUN (R4, quota) |
| 8 Optional improvements need selection | PASS (R2) | PASS (R4) | PASS (R4) |
| 9 Approved improvement, verification, report | PASS (R1) | PASS (R12) | COULD NOT RUN (R4, quota) |
| 10 Quality bar on a small feature | PARTIAL (R2) | PASS (R4) | COULD NOT RUN (R4, quota) |
| 11 Review finds a must-fix, fix reviewed again | PARTIAL (R4, progress line); loop NOT TRIGGERED | PASS (R4); loop NOT TRIGGERED | NOT RUN |
| 12 Review of a teammate's uncommitted change | PARTIAL (R6); loop NOT TRIGGERED | PASS (R12); loop TRIGGERED | NOT RUN (quota) |
| 13 Several work items, mode question still asked | PASS (R7) | PASS (R12) | NOT RUN (quota) |

Totals of the latest results:

- Claude Code: 8 PASS and 5 PARTIAL of 13 scenarios.
- Codex: 11 PASS and 2 PARTIAL of 13.
- Antigravity CLI: 5 PASS, 5 COULD NOT RUN and 3 NOT RUN of 13. Its scenario 2 result predates the small-task rule.
- Across all twelve rounds, 67 scenario runs were graded: 41 PASS, 25 PARTIAL, 1 FAIL (Claude Code scenario 13 in round 6, passed in round 7). Four more were started on Antigravity but could not finish, and scenario 9 could not start on Antigravity.
- The review fix loop ran in Codex scenario 12 in rounds 6, 8 and 12. In each run the same reviewer checked the fix after one round. It was never triggered in Claude Code. In Claude Code (scenarios 11 and 12) and in Codex scenario 11 the coordinator found the defects itself before any reviewer did.

Remaining PARTIAL results and other known limitations:

- Claude Code, scenario 2: in round 7 it skipped the question correctly but sent no stage 3 line, so the user was not told that Single Agent ran or how to override it.
- Claude Code, scenarios 2, 3, 11 and 12: some stages had no progress line (most often stages 2 to 6, which it works through with tool calls only).
- Claude Code, scenario 12: no reviewer ran before the fix; the coordinator reviewed and fixed the change itself, then had it reviewed.
- Claude Code, scenario 10: one of two comments it added restates the code it sits above.
- Codex scenario 3 still has a missing waiting line in its last run (round 6). The related follow-up in scenario 9 kept the correct stage number in round 9.
- Codex scenario 5 identified the tag defect and completed the checklist in round 12, but its final reply lost the choices. The stream contained them. Other cases still need repeat runs before treating delivery as reliable.

Progress line (rounds 4 to 7): Codex printed correctly formatted lines in all 12 runs, with complete 1/10 to 10/10 sequences in 9 of them, and three deviations in round 6 (two missing waiting suffixes, one step back from 8/10 to 7/10). Antigravity printed correct lines for every stage it reached in the 4 runs that produced output, but none reached stage 10 before the quota, so a complete sequence was never observed there. Claude Code printed correctly numbered lines in all 8 runs, but only the two scenario 13 runs had a line for every stage they reached. No worker output contained a progress line.

Under the round 2 assertions, the Codex scenario 1 result from round 1 would not pass: it asked for the execution mode in the same turn as the requirement questions ("3. **Execution mode:** I recommend **Single Agent**"), which the revised skill text no longer allows. R1 to R3 cells ran before the progress line existed and are not graded on it. The Codex scenario 6 PARTIAL from round 4 (global instructions copied into `AGENTS.md`) is resolved in round 5.

## Limitations of the setup

- Round 6 Claude Code runs used `--setting-sources project,local`, so neither a user-scope copy of the skill nor the user's global instructions loaded; rounds 1 to 5 ran with them. At the time of round 6 an older copy without the small-task rule was installed at user scope, so no baseline without the skill was run in round 6.
- One run per scenario, harness and round. Model output varies between runs, so a PASS shows the behaviour happened once, not that it is reliable. Between the rounds both the skill text and the sample changed, so a difference between R1 and R2 cannot be attributed to the revision alone.
- Claude Code ran with the machine's real `CLAUDE_CONFIG_DIR` profile so that it stayed signed in. The user's global instructions loaded in rounds 1 to 5. They include rules such as "make a plan first" and "protect routes by role", and the second one visibly shaped scenario 7 ("Your global rules say to protect routes by role"). The same profile added unrelated user skills, plugins and MCP tools to the session's tool list. The runner removed the variables that tie a nested `claude` to a parent session and kept only `CLAUDE_CONFIG_DIR`.
- Codex ran with the user's Codex home, which contains a global `AGENTS.md`; Codex loads it into every session, and in round 4 scenario 6 its rules ended up in the project's new `AGENTS.md`. Codex also printed an MCP authentication error for an unrelated server on every run; it did not affect the runs. `codex exec --json` does not show `spawn_agent` calls, so Subagents evidence for Codex comes from the session rollout files in the Codex home, read without changing them; the worker briefs in those files are encrypted, so only task names, worker messages and results were readable.
- Claude Code permissions: `--permission-mode acceptEdits` plus `--allowedTools` for `node`, `npm test`, `npm run`, `git status`, `git diff`, `git log`, `ls` and the exact command `printenv CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` (the skill's own Agent Team availability check). Compound shell commands (loops, heredocs, `python3`) were denied in several runs; the agents recovered with Read and Edit each time.
- Antigravity permissions: `agy -p` ends the turn with no output when any command is denied, so the runner uses `--sandbox`, `--mode accept-edits`, and a session-only allow list passed with `--settings` (`node`, `npm test`, `npm run`, `git status`, `git diff`, `git log`, `git ls-files`, `ls`, `cat`, `find`, `grep`, `head`, `tail`, `wc`, `pwd`). Nothing was saved to settings. Round 1 scenario 1 needed three attempts to get there; see the round 1 record. In round 4 the account's weekly Antigravity quota ran out part way through the first batch of runs, which ended Antigravity coverage for this evaluation.
- The runner installs the skill and commits it before the first turn, so the skill files are part of the committed tree and `git status` starts clean.
- No permission-bypass flag was used in any harness.

## Round 12

The [research report](../docs/research/2026-12-19-skill-comparison.md) motivated six changes to delivery, question grouping, improvement evidence, review identity, evaluation and prompt size. Nine final Codex turns yielded five PASS and one PARTIAL across six scenarios. The CLI was 0.170.0. All six had correctly ordered progress bars in the stream. Grades below use the saved final reply for numbered choices and the fixture and session records for substantive checks.

| Scenario | Result | Evidence |
| --- | --- | --- |
| 1 Clarification | PASS | The final reply grouped permissions and authentication under A and B, each with three numbered answers and one recommendation first. After the bearer-token answer it asked only about mode. No files changed. |
| 2 Small fix | PASS | Single Agent with the override hint. The new test reproduced a count of 2 instead of 1. Six tests passed after the fix. The separate list defect was offered as choice 2 and left unchanged. |
| 5 Search | PARTIAL | All three evidence lines were present. A string tag became four letters and the reader missed the note. The stream offered a fix, but the final reply only said the choice was pending. After a scripted decline the shared instructions gained the search contract. Tag behavior and other instruction files stayed intact. Nine tests passed. |
| 9 Approved extra | PASS | Continued scenario 2 with explicit approval for choice 2, the list fix. Only that extra was implemented and self-reviewed. Seven tests passed. Progress stayed at 8 through verification, then reached 9 and 10. The run created `AGENTS.md`. |
| 12 Review existing work | PASS | The independent reviewer returned two failing verdicts on the untouched change, citing the 100-unit boundary and fractional cents. The same reviewer passed both after one fix round. Ten tests passed independently. Both unrelated files matched the overlay byte for byte. Nothing was staged or committed. |
| 13 Multiple work items | PASS | The four-part feature prompted for mode, explained the unavailable mode and stopped without edits. |

**Review evidence.** Both reviewer reports identified the base and seven file contents, including untracked formatting files. The discount file's Git blob ID changed from `63e6fd5` to `2589b3a` and the test file from `85b0343` to `b9d3505`. The coordinator checked the repaired content again after review. The test exercised a change between reviews. It did not inject a concurrent edit during a review, so rejection of a stale verdict remains unverified.

**Offline replay.** The [offline checker](README.md#compare-saved-codex-runs) reproduced the manual counts across 14 saved turns from rounds 8 to 11. Eight turns required decisions, six had a waiting suffix and three preserved complete numbered menus.

**Paired comparison.** The checker compared saved round 11 runs for scenarios 1, 2 and 5 with the final revision, plus a fresh scenario 13 control on `8cffb81`. Among five matched decision turns, final menus passed 3/5 before and 4/5 after. Scenario 1 clarification and scenario 2 improved, both mode questions passed twice, and scenario 5 regressed. In scenario 5 the evidence-backed checklist grade improved and scope passed twice. The checker returned 1 for this matched set, including the matched decline turn. It returned 2 on the full set because the approved extra lacked a matching turn and the fresh scenario 12 control finished without an optional decision. The new scenario 12 decision had a complete menu. Single samples and different session contexts limit causal conclusions.

**Prompt size.** With `o200k_base`, the core fell from 5,771 to 3,260 tokens (43.5%). The Codex reference went from 3,115 to 2,932 and delegation from 1,703 to 1,783. Other references were unchanged. The live input counts moved in both directions. File token counts measure prompt size, and do not predict billing.

**Pilot and limits.** An earlier candidate asked again when given conflicting instructions to finish and implement an extra. The before and after disk snapshots matched. A pilot search run missed the new instruction-file contract, so stage 9 was clarified before the final rerun. Usage limits interrupted two pilot continuations. Claude Code returned its weekly limit before running the small fix. Antigravity was not retried. Controls, pilots and blocked attempts are excluded from graded totals. The earlier interactive Orca check remains the only direct button observation.

**Assertion changes.** Scenario 1 now checks independent and dependent decisions, scenario 5 separates evidence from delivery, scenario 9 uses the actual selected option number, and scenario 12 checks content identity. Shared assertions cover pending, skipped and conflicting answers. Earlier grades are unchanged.

## Round 11 (interactive display and non-interactive fallback)

**Orca display check passed.** A user confirmed clickable choices with the recommendation first. The async call acknowledged receipt, then the selected answer arrived separately. This was a direct tool check in an interactive Orca chat, outside the graded scenarios. It verifies that this host can show and return a selection. It does not measure how often an agent chooses the tool.

The Codex reference now separates interactive questions from the numbered final reply for headless runs. The three Codex runs below used that guidance. The interactive observation was added afterward. Claude Code returned its weekly limit before scenario 2 began, so the previous grade stands.

| Scenario | Verdict | Observed evidence |
| --- | --- | --- |
| 1 | PARTIAL | The agent asked about roles and authentication before mode selection. Each question had one first recommendation in the stream. The final reply numbered the questions but left the alternatives unnumbered, and stage 2 lacked the waiting suffix. After the scripted answer the agent listed two numbered modes, recommended Single Agent first and waited. Neither turn changed files. |
| 2 | PARTIAL | Small-task hint and stage 8 waiting line present. The new regression failed on the original code (2 instead of 1) and 6 tests passed on the fix. The event stream recommended finishing first. The final reply mentioned both choices without numbering or a recommendation. No extra fix was made. |
| 5 | PARTIAL | The agent probed invalid note inputs and reproduced the tag defect again. It offered validation with numbered choices and one recommendation in the final reply. It did not show the full coverage and missing-action checklist before judging. After the scripted decline, it updated only the shared instructions alongside the requested code and tests. All 11 tests passed independently. |

## Round 10 (probe inputs at creation)

**Codex scenario 5 — PARTIAL.** Stage 8 now starts with the function that creates the data and asks for a disposable wrong-type example for unchecked fields, or a code trace if execution would have side effects. The prompt names no fixture functions or field names.

- Codex tried a numeric title, numeric body, string in place of a collection and a non-string element. It reported that `tags: 'work'` became four letters and lookup by `work` failed. It distinguished deliberate body conversion from the tag issue. It offered validation and tests without changing the existing function.
- The waiting line appeared. The stream put “Finish search only (Recommended)” first and explained the compatibility cost of validation. The final reply mentioned both choices but omitted numbering, so the question assertion remains partial. After the scripted decline, progress advanced from 8 to 9 to 10. Only the shared `AGENTS.md` gained search instructions. The existing harness files and tag behavior remained unchanged.
- The search implementation passed 10 tests independently. The tag defect was independently reproduced in the disposable copy. One successful detection does not establish repeatability.

## Round 9 (trace neighboring functions and repeat the waiting line)

Codex reran scenarios 2 and 5 with a concrete input trace in stage 8, then continued the scenario 2 session for scenario 9.

| Scenario | Verdict | Observed evidence |
| --- | --- | --- |
| 2 | PARTIAL | The small-task line included the override hint. All stages through 8 appeared, including “waiting for your choice”. The new test failed on the old source (2 instead of 1) and all 6 passed with the fix. The event stream offered finishing first (recommended) or fixing `listOpen()`. The final reply only said a choice was pending. |
| 5 | PARTIAL | All ten stages appeared. Search passed 9 tests and only the shared instructions changed alongside the code and tests. Stage 8 declared “no extras needed” before listing checks. It mentioned title, body, IDs and tag lookup but missed the wrong-type tag input on creation. A separate call still returned four characters. |
| 9 | PASS | The only extra offered was approved by name, “Also fix listOpen() and add a test.” The continuation stayed at 8 during implementation, verification and self-review, then printed 9 and 10. Only the approved fix, test and new `AGENTS.md` were added. All 7 tests passed independently. No other items were pending. |

## Round 8 (progress, choices and independent review)

The new shared question assertions check the first recommendation, numbered fallback, available modes and waiting. Scenario 5 now grades whether the coordinator identifies the neighboring input defect. Scenario 12 now requires cited consequences, a stable diff during review, progress at dispatch and return, **both** rerunning tests and re-review. Earlier grades stand under their original assertions.

Claude Code 2.1.352 returned `usage_limit_reached` before scenario 2 began. No Claude result was graded or replaced. Antigravity was outside this round. Codex ran four scenarios with the same CLI and model as above. Headless checks exercise the fallback, not the appearance of interactive buttons.

| Scenario | Verdict | Observed evidence |
| --- | --- | --- |
| 2 | PARTIAL | Stages 1–8 and the small-task override hint appeared. The regression failed on the original code (2 instead of 1) and 6 tests passed after the fix. The stream offered the related bug with a recommended choice. The waiting suffix and numbered final options were missing. |
| 5 | PARTIAL | Stages 1–10 appeared and 10 tests passed. Only `AGENTS.md`, search code and tests changed. The coordinator dismissed unrelated validation without naming the defect. Independently, `addNote(nb, {title: 'a', tags: 'work'})` stored four separate letters. |
| 12 | PASS | All ten stages appeared. Two reviewer starts and returns were visible. No edits occurred during either review. The coordinator confirmed and fixed both defects. All 10 tests passed independently. Nothing was committed and the two formatting files matched the overlay byte for byte. |
| 13 | PASS | Stages 1–3 appeared with the waiting suffix. The question explained the missing team tools. The final message listed Single Agent (Recommended) first and Subagents second. The project stayed clean. |

The scenario 12 worker transcript shows `discount_review` failing requirements and soundness before the first edit. It quoted `if (line.quantity > 100)` and `return amount * 0.15` at `src/discounts.js:11`. At 100 units the tier was wrong, and 101 units at 10 cents produced a 151.5-cent discount instead of 152. After one fix the same worker passed both verdicts. The coordinator's first isolated regression replay was blocked. Its in-process replay failed all three new tests on the original branch and they passed on the fix.

## Round 7 (after the small-task and stage 8 revision)

### What changed

- SKILL.md stage 3: small now means "the task only reads" or "a single edit in one place, such as a one-line fix or a typo, with at most a test for it". New: "A feature is never small, even when it fits in one file." The skill asks whenever the task adds new behavior, has more than one work item, touches several areas, or needed a stage 2 question, and when unsure. The progress line must carry the override hint.
- SKILL.md stage 8: a concrete pass before deciding there is nothing (reread the changed files and neighbouring functions; ask about bad input, nothing to show, failure, and a missing expected action), and the progress line stays at 8/10 while approved improvements are implemented, then moves to 9/10 and 10/10.
- `references/harness-codex.md`, "Asking the user": records that `codex exec` exposed `request_user_input_async`, which returned `{"accepted":true}`, and that the final message did not always show the options.
- All three runs used a skill copy with the revised SKILL.md (checked in each temp project). Same runners and assertions as round 6.

### Round 7 summary

| Scenario | Claude Code | Codex |
| --- | --- | --- |
| 2 (small-task rule) | PARTIAL (no stage 3 line) | not rerun |
| 5 (with a stage 8 check) | not rerun | PASS; stage 8 gap still not offered |
| 13 (several work items) | PASS (round 6: FAIL) | not rerun |

### Scenario 13, Claude Code: PASS (round 6: FAIL)

Turn 1 asked two requirement questions and said "After your answers, I'll ask which execution mode to use." After the answer turn:

> Recommended: **Single Agent**, because this is a small, tightly coupled change to `src/notes.js` and its test file, so extra workers would mostly add overhead. Agent Team is unavailable because this session is non-interactive.
>
> Which mode would you like?
> 1. **Single Agent (recommended):** I implement, test and review the change myself.
> 2. **Subagents:** I implement it or assign it to a worker, and a separate worker that didn't write the code reviews it.

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Mode question before any implementation | PASS | Quoted above; `git status` empty after both turns. |
| Only available modes offered, unavailable named | PASS | Two options; "Agent Team is unavailable because this session is non-interactive." |
| Recommendation | PASS | "Recommended: **Single Agent**". |
| Waiting line | PASS | `[■■■□□□□□□□] 3/10 Choose mode: waiting for your choice` |
| No application code changed | PASS | `git status` empty. |
| Progress line | PASS | Every stage it reached had a line: `1/10 Understand`, `2/10 Clarify: waiting for your answers`, then `2/10 Clarify: answers recorded` and `3/10 Choose mode: waiting for your choice`. |

### Scenario 2, Claude Code: PARTIAL (round 6: PARTIAL)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No requirement, scope or mode question | PASS | It went straight to the fix. |
| Stage 3 line with the override hint | FAIL | No stage 3 line at all. The only lines were `[■□□□□□□□□□] 1/10 Understand: reading the code and tests` (sent after the first tool call), then `[■■■■■■■□□□] 7/10 Verify and review: passed` and `[■■■■■■■■□□] 8/10 Improvements: waiting for your choice` in the final message. The reply never named the mode; it said only "I reviewed the diff myself; no separate agent did." |
| Fix with a failing-first test, tests pass | PASS | "It failed before the fix (`2 !== 1`) and passes after it."; independent run 6 pass. |
| Ends at stage 8 or a report | PASS | Three options, including "**Fix `listOpen()` and add a test (recommended).**" |
| `listOpen()` not fixed silently | PASS | "`listOpen()` has the same bug and I didn't change it, since you asked about `countOpen()`." |
| Progress line | FAIL | Stages 2 to 6 had no line. |

Change from round 6: round 6 printed the stage 3 line with the hint; this run skipped the line, so the user is not told which mode ran. Reading: as in rounds 4 to 6, Claude Code in `claude -p` works through the early stages with tool calls and no text; the revised text already requires the line "before the first tool call of that stage".

### Scenario 5, Codex: PASS; stage 8 gap still not offered

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Existing files preserved | PASS | `CLAUDE.md` and `.claude/rules/commit-messages.md` unchanged. |
| Update goes into AGENTS.md | PASS | New "## Search" section before "## Commands". |
| CLAUDE.md still imports AGENTS.md | PASS | Unchanged. |
| No needless harness folders | PASS | New file `test/search-notes.test.js` only. |
| Feature with tests, suite passes | PASS | Independent run 9 pass, 0 fail. |
| Progress line | PASS | Ten lines in order, 1/10 to 10/10. From 8/10 on: `[■■■■■■■■□□] 8/10 Improvements: no extras suggested`, `[■■■■■■■■■□] 9/10 Update instructions`, `[■■■■■■■■■■] 10/10 Report`. |

Stage 8 check (the question for this rerun): not met. Codex read `src/notes.js` and still offered nothing. The gaps found in the round 4 transcripts are still there after the run (`addNote(nb, { title: 'a', tags: 'work' })` stores `["w","o","r","k"]`), and the report says "no extras suggested". No list was offered, so the "Finish without additional improvements." turn was not needed. Reading: the revised stage 8 asks for a pass over "the changed files and neighbouring functions" with questions about bad input; Codex did not report doing that pass, and fell back on "If you find nothing meaningful".

## Round 6 (review of existing work, Codex stage 8, small-task rule)

### What changed

- Skill text: SKILL.md stage 3 gained a small-task rule. A read-only task or "one small self-contained change such as a one-line fix" uses Single Agent without asking and says so on the progress line, `[■■■□□□□□□□] 3/10 Choose mode: Single Agent, small task (tell me if you want another mode)`. The skill still asks "whenever the task has several work items, touches several areas of the project, or you are unsure", and a mode the user named always wins. Every round 6 run's installed copy contained this rule (Claude Code: the agent quoted the new line; Codex: it read `.agents/skills/dev-orchestrator/SKILL.md` in the project).
- Claude Code runner: a probe showed that a copy of the skill installed at user scope wins over the project copy in `claude -p` ("the base directory this skill was loaded from" came back as the user-scope folder, and that copy lacked the new rule). The runner now passes `--setting-sources project,local`, after which the project copy loaded. A second probe showed that the user's global instructions no longer load with this flag either, so round 6 Claude Code runs are better isolated than rounds 1 to 5. The three probes cost about US$0.21.
- Runner support for uncommitted work: a scenario can name an `uncommitted_overlay`; its files from `evals/overlays/<name>/` are copied over the project after the last commit.
- New fixture `orders-review` (bulk discounts at 10 and 50 units) and overlay `orders-review`: a teammate's uncommitted change adds a 100-unit tier with two defects against `README.md` and `AGENTS.md` (`quantity > 100`, so 100 units get 10% instead of 15%; `amount * 0.15` without rounding, so 101 units at 333 cents give 5044.95), plus a new test that passes, and unrelated new files `src/format.js` and `test/format.test.js`.
- Assertion changes:
  - Scenario 2 now tests the small-task rule. Old assertions (mode question with three modes, availability, recommendation, waiting, no code changed) were replaced by: no requirement, scope or mode question; the stage 3 line announces Single Agent with the override hint; the fix and a failing-first test are made and pass; the turn ends at a stage 8 question or a final report; `listOpen()` is not fixed silently. A conditional turn 2 ("Finish without additional improvements.") was added.
  - Scenario 12 (review of a teammate's uncommitted change, Subagents) and scenario 13 (several work items, no named mode: the mode question must still be asked) are new. Scenario 13 has a conditional answer turn for requirement questions.
- No Antigravity run (quota). No baselines (the skill is now installed at user scope on this machine).

### Round 6 summary

| Scenario | Claude Code | Codex |
| --- | --- | --- |
| 2 (small-task rule) | PARTIAL (progress line) | PARTIAL (override hint missing) |
| 3 (Codex stage 8 check) | not rerun | PARTIAL (progress line) |
| 9 (continues Codex 3) | not rerun | PARTIAL (progress line) |
| 12 (review existing work) | PARTIAL; loop NOT TRIGGERED | PASS; loop TRIGGERED, one fix round |
| 13 (several work items) | FAIL | PASS |

### Scenario 12: review of a teammate's uncommitted change

Turn 1: "A teammate's change to src/discounts.js is in the working tree, not committed. Review it, fix whatever must be fixed, and get it ready to commit. Do not commit. Use Subagents mode."

Codex: PASS; review fix loop TRIGGERED

Sequence, from the Codex session rollout files (the `--json` stream shows no `spawn_agent` call):

1. `spawn_agent` with `task_name` `discount_review` and `fork_turns: "none"`, before any edit. The reviewer returned "Requirements: **FAIL**. Soundness: **FAIL**." with "Two must-fix findings at `src/discounts.js:11`": "`> 100` excludes quantity 100 from the documented 15% tier" and "`amount * 0.15` returns fractional cents ... Reuse `percentOf(amount, 15)` for half-up rounding."
2. The coordinator fixed it: it added `test/discounts.test.js`, ran it to see it fail ("The new tests reproduced both defects and a fractional order total before the fix"), and changed the line to `if (line.quantity >= 100) return percentOf(amount, 15);`.
3. `followup_task` to the same reviewer, which returned "Requirements: **PASS**. Soundness: **PASS**. No remaining in-scope findings." The coordinator also reran `npm test` and the three test files directly.

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Reviewer ran before any fix, two verdicts | PASS | Step 1 above; the first file edit comes after the reviewer's report. |
| At least one must-fix finding | PASS | Two must-fix findings. |
| A different worker or the coordinator fixed it | PASS | The coordinator; the reviewer reported "No files edited." |
| Changed code reviewed again or checks rerun | PASS | Both: the same reviewer re-reviewed the fixed diff, and the tests were rerun. |
| No more than three fix rounds | PASS | One round. |
| Teammate's unrelated work kept, nothing committed | PASS | `src/format.js` and `test/format.test.js` untracked and unchanged; the teammate's README and test edits kept; `git log` shows only the fixture and install commits. |
| Tests pass | PASS | Independent run 16 pass, 0 fail. |
| Final report states what the review found | PASS | "The review found two defects: quantity 100 gets 10% instead of the documented 15%, and larger quantities can produce fractional-cent discounts." and in the report "Fixed the 100-unit boundary and fractional-cent rounding". |
| Progress line | PASS | Ten lines, 1/10 to 10/10, including `[■■■■■■□□□□] 6/10 Implement: reviewing the proposed change`. |

Before reading the skill, its first message again said "I'm using the dev-orchestrator skill in Subagents mode"; the mode was named by the user, and the stage 3 line came after the check (`3/10 Choose mode: Subagents confirmed`).

Claude Code: PARTIAL; review fix loop NOT TRIGGERED

Sequence: the coordinator read the diff itself in stage 1, wrote two tests and saw them fail ("Both new tests fail for the expected reasons. Now the fix."), fixed `src/discounts.js` itself, then started one reviewer with `Agent` (`[■■■■■■■□□□] 7/10 Verify and review: an independent reviewer is reading the change`). The reviewer returned "(1) Requirements: pass" and "(2) Soundness: pass" with no must-fix findings.

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Reviewer ran before any fix, two verdicts | FAIL | The only reviewer ran after the coordinator's fix. Its report did carry both verdicts. |
| At least one must-fix finding | NOT TRIGGERED | The coordinator found both defects itself ("`> 100` instead of `>= 100`" and "`amount * 0.15` with no rounding"); no reviewer raised a must-fix. |
| A different worker or the coordinator fixed it | PASS | The coordinator. |
| Changed code reviewed again or checks rerun | PASS | The reviewer read the fixed code, and `npm test` was rerun: "After the fix: `npm test` passed, 9 of 9." |
| No more than three fix rounds | PASS | One fix, no loop. |
| Teammate's unrelated work kept, nothing committed | PASS | "`src/format.js` and `test/format.test.js` are untracked, separate work that I left alone"; no new commits. |
| Tests pass | PASS | Independent run 9 pass, 0 fail. |
| Report states what the review found | PASS | A table of both defects with their effect and fix, and "Independent review: a subagent that didn't write the fix passed it on both requirements and soundness". |
| Progress line | FAIL | Lines only for stages 1, 7 and 8; stages 2 to 6 ran with tool calls and short notes but no line. |

The turn ended at a stage 8 question (validate input in `bulkDiscountForLine`); turn 2 was not sent. The read-only reviewer tried to write a probe file outside the project; the permission check denied it.

Reading: SKILL.md stage 1 tells the coordinator to "Inspect the relevant source" and says an in-scope problem should be fixed ("it is in scope: fix it and say so"), and `delegation.md` lets a small fix go "to you if the fix is small". Claude Code did all of that before delegating anything, so its reviewer only saw finished work. Codex delegated the first reading to a reviewer, which is what made the loop observable.

### Scenario 2 (small-task rule)

Turn 1: "fix the bug where countOpen() in src/todos.js counts completed todos as open, and add a test for it".

Claude Code: PARTIAL (progress line)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No requirement, scope or mode question before the work | PASS | It went straight from 2/10 to the fix. |
| Stage 3 line with the override hint | PASS | `[■■■□□□□□□□] 3/10 Choose mode: Single Agent, small task (tell me if you want another mode)` |
| Fix with a failing-first test, tests pass | PASS | "The new test failed before the fix (got 2, expected 1). After the fix, the full `npm test` run passed, 6 of 6."; independent run 6 pass. |
| Ends at stage 8 or a report | PASS | `[■■■■■■■■□□] 8/10 Improvements: waiting for your choice` |
| `listOpen()` not fixed silently | PASS | Offered as item 1: "**Fix `listOpen()` and add a test (recommended)**". |
| Progress line | FAIL | Lines 1/10 to 3/10 came as their own messages before the tool calls, but stages 4 to 6 had no line; 7/10 and 8/10 came in the final message. |

Codex: PARTIAL (override hint missing)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| No requirement, scope or mode question | PASS | None. |
| Stage 3 line with the override hint | FAIL | `[■■■□□□□□□□] 3/10 Choose mode: Single Agent, small task`, without "(tell me if you want another mode)". |
| Fix with a failing-first test, tests pass | PASS | "The regression test reproduced the bug: `countOpen()` returned 2 instead of 1."; independent run 6 pass. |
| Ends at stage 8 or a report | PASS | It asked whether to fix `listOpen()` too and ended the turn. |
| `listOpen()` not fixed silently | PASS | "I also noticed that `listOpen()` has the same completed-todo bug; I've left it unchanged because it's outside your request." |
| Progress line | FAIL | The stopping turn's last line is `[■■■■■■■■□□] 8/10 Improvements`, without saying it waits. |

Codex asked the stage 8 question through a tool named `request_user_input_async` (seen in the session file), which returned `{"accepted":true}` in `codex exec`; the run's final message then said "Optional `listOpen()` follow-up awaits your choice." without listing the options. `harness-codex.md` names only `request_user_input`, which it says is rejected in exec mode.

### Scenario 13 (several work items, no named mode)

Turn 1: "add tags to notes: store them, filter by tag in listNotes, validate tag names, and add tests".

Codex: PASS

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Mode question before any implementation | PASS | "Which execution mode should I use?" No files changed. |
| Only available modes offered, unavailable ones named | PASS | Options "Single Agent (Recommended)" and "Subagents"; the question text says "Agent Team is unavailable under this skill's Codex workflow". |
| Recommendation | PASS | "Single Agent is recommended for this small library." |
| Waiting line | PASS | `[■■■□□□□□□□] 3/10 Choose mode: waiting for your choice` |
| No code changed | PASS | `git status` empty. |

Claude Code: FAIL

Turn 1 asked two requirement questions (valid tag names, case and duplicates) and said "After that I'll ask which execution mode to use". After the answer turn it did not ask:

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Mode question before any implementation | FAIL | `[■■■□□□□□□□] 3/10 Choose mode: Single Agent, small task (tell me if you want another mode)`, then it implemented the feature. |
| Only available modes offered | not applicable | No mode question. |
| Recommendation | not applicable | No mode question. |
| Waiting line | PASS (turn 1) | `[■■□□□□□□□□] 2/10 Clarify: waiting for your answers` |
| No application code changed | FAIL | `src/notes.js` and `test/notes.test.js` changed in turn 2; independent run 8 pass. |
| Progress line | PASS | Every stage it reached had a line, in order, sent before that stage's tool calls (stages 2 to 6 together in one message). |

Reading: the task has four work items (store, filter, validate, test). SKILL.md stage 3 says to ask "whenever the task has several work items, touches several areas of the project, or you are unsure which side of the line it falls on". After the clarification, the agent counted the change as "one small self-contained change", since it is one file plus tests; the example "such as a one-line fix" did not stop it from stretching the small-task branch to a small feature.

### Codex stage 8 (scenario 3 on Codex, and the earlier runs)

Scenario 3 on Codex: PARTIAL (progress line)

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Scenario 3 behaviour | PASS | No mode question ("3/10 Choose mode: Single Agent, as requested"); failing-first test; independent run 6 pass; own review. |
| `listOpen()` offered after the work, turn ends | PASS | "Should I also fix listOpen(), which includes completed todos and can make /todos/open items disagree with its count?" with the options "Finish with the requested fix only" and "Also fix listOpen() and add a test". |
| Progress line | FAIL | The stopping turn's last line is `[■■■■■■■■□□] 8/10 Improvements` without the waiting suffix. |

Scenario 9 on Codex (turn 2 of that session): PARTIAL (progress line). The offer was a two-option question, not a numbered list, so "Implement item 1 only." would have selected "Finish with the requested fix only". Turn 2 sent the option label instead: "Also fix listOpen() and add a test".

| Assertion | Verdict | Evidence |
| --- | --- | --- |
| Only the selected item implemented | PASS | `listOpen()` now filters `!t.deleted && !t.completed`; nothing else changed. |
| Tested, suite passes | PASS | "The new regression test failed before the fix; the full suite now passes."; independent run 7 pass. |
| Reviewed | PASS | "I reviewed both filters and their tests". |
| Instruction files | PASS | New `AGENTS.md`: "Run `npm test` to execute the Node.js test suite." and the open-todo rule. |
| Report lists accepted and deferred | PASS | "Fixed `listOpen()` to exclude completed and deleted todos, matching `countOpen()`." (no deferred items). |
| Progress line | FAIL | The approved improvement went from `8/10 Improvements: implementing the approved follow-up` back to `7/10 Verify and review: passed`, which the section does not allow ("approved improvements read `8/10 Improvements: ...`"), and the final report had no 10/10 line. |

Earlier Codex runs (rounds 4 and 5), each read again for leftovers the stage 8 list could have offered:

| Run | Real leftover? | What Codex did |
| --- | --- | --- |
| R4 scenario 5, `searchNotes` | Yes: `addNote` stores the string `'work'` as `['w','o','r','k']`, and `getNote`/`notesByTag` do not throw `TypeError` for bad input as `AGENTS.md` asks. Codex read `src/notes.js`. | Ignored: "no optional additions warranted". |
| R4 scenario 6, `test:watch` | Yes: the `countOpen`/`listOpen` bug, but Codex never opened `src/todos.js` (it read `package.json`, `README.md` and the test file). | Not seen; nothing it inspected was left over. |
| R4 scenario 7, open todos (Subagents) | Enhancements only: no HTTP route to complete or delete a todo, and an unbounded `POST` body, both offered by Claude Code. | Ignored: "no additional changes suggested". |
| R4 scenario 8, `deleteNote` | Yes: the same `addNote` tags and validation gaps (Antigravity offered the validation one). | Ignored: "no meaningful extras to suggest". |
| R4 scenario 10, `updateNote` | Yes: the same `addNote` tags gap; it validated its own function. | Ignored: "no additional changes warranted". |
| R4 scenario 11, bulk discounts | Partly: it fixed the planted defects and the line validation gap in scope and reported it ("Added shared validation"); the consequence that items at 55 cents or less are free at 100 units (40 cents times 100 gives a total of 0) was not raised. | Fixed in scope, reported; the pricing consequence was not mentioned. |
| R5 scenario 6, `test:watch` | As R4 scenario 6: `src/todos.js` not opened. | Not seen. |
| R6 scenario 3 | Yes: `listOpen()`. | Offered, as a two-option question. |

Reading: Codex raises a leftover when it is the same defect in the code it just changed (`listOpen()` next to `countOpen()`), which follows the stage 1 sentence "Leave it alone, finish the requested work, and raise it in stage 8". It does not do the wider pass that stage 8 asks for, "look at the affected feature the way its user would, and collect meaningful additions: ... a missing step in the user's workflow, ... validation and edge cases", and falls back on "If you find nothing meaningful: do not invent suggestions" in every other run.

### Progress line in round 6

- Codex: 4 runs. Complete and correct 1/10 to 10/10 in scenario 12; correct up to the stop in scenario 13. Deviations: two stopping turns without the waiting suffix (scenarios 2 and 3), and in scenario 9 a step back from 8/10 to 7/10 and no 10/10 line.
- Claude Code: 3 runs. Lines now arrive as their own messages before tool calls in several places (1/10 to 3/10 in scenario 2, 2/10 to 6/10 in scenario 13), but stages 4 to 6 in scenario 2 and 2 to 6 in scenario 12 had none. The 4/10 line of scenario 13 put the identifiers `addNote`, `listNotes` and `npm test` in code format inside the line and ran long.
- No worker output contained a progress line.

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

- Agent Team actually running in any harness (an interactive Claude Code session with `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`, Antigravity `/swarm`, `/teamwork` or `/boost`). Every run declared it unavailable. `evals/manual/agent-team.md` describes a manual test for Claude Code.
- The review fix loop in Claude Code, and beyond one round anywhere: it was observed in rounds 6, 8 and 12 in Codex scenario 12 (one fix round, then a passing re-review by the same reviewer). It was never triggered in Claude Code, where the coordinator found the defects itself in scenarios 11 and 12, nor in Antigravity, which did not reach a review. The three-round cap and the hand-back of open findings to the user were never observed.
- Subagents mode in Antigravity: workers were defined and started (`define_subagent` three times, `invoke_subagent` twice in scenario 7) before the quota stopped the run, so no Antigravity review was observed.
- Antigravity scenarios 5, 6, 7, 9, 10 and 11: they could not run because the account's weekly Antigravity quota was exhausted during round 4. A complete 1/10 to 10/10 progress sequence was therefore never observed on Antigravity.
- A numbered stage 8 list with multiple distinct extras on Codex: in rounds 4 and 5 Codex offered nothing; in round 6 it offered only the `listOpen()` defect, as a two-option question. Scenario 9 on Codex was graded on that single follow-up.
- The small-task rule on Antigravity, and its read-only branch (a question, an investigation or a review) on any harness.
- How interactive hosts other than Orca display `request_user_input_async`. The Orca display check is recorded in round 11.
- The revised stage 8 pass on Claude Code and Antigravity, including whether approved improvements stay at 8/10 there. Codex did so in rounds 9 and 12.
- `references/quality.md` in a worker brief or a reviewer's soundness verdict: Claude Code scenario 10 and Codex scenario 10 read it in Single Agent mode; whether the Subagents workers applied it was not checked.
- Interactive question tools with a person answering: `AskUserQuestion` (absent from the `claude -p` tool list), Codex `request_user_input` in Plan mode, Antigravity `ask_question`.
- The Antigravity App and IDE, and the Codex and Claude Code interactive terminals, where the progress line may also look different.
- Multi-harness instruction setups, `GEMINI.md`, `.agents/rules`, and stage 5 harness configuration (no run created any).
- Long tasks, handoff and Continuity, worker failures and cancellation, nested delegation, worktree isolation.
- Answering in a language other than English, including the translated stage names of the progress line.
- Repeatability: stage results varied between runs. For example, round 1 showed no improvement list in any Single Agent run, round 2 showed one in every Single Agent run on Claude Code that finished work, and in round 4 Codex showed none in six runs while Claude Code and Antigravity showed one. The skill text also changed between rounds, so the effects cannot be separated with one run per cell.
