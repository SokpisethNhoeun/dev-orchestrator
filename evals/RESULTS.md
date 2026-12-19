# dev-orchestrator eval results

Date: 2026-12-19

| Harness | CLI version | Model |
| --- | --- | --- |
| Claude Code | 2.1.352 | `--model sonnet`, reported as `claude-sonnet-5-5` in every run |
| Codex | codex-cli 0.170.0 | default from the local Codex config (`gpt-6.1-sol`, reasoning effort medium); the JSON output does not report it |
| Antigravity CLI | agy 1.6.1 | default model; the stream output does not report it |

Node v24.16.0. Three rounds ran on the same day. Round 1 used the first skill text. Round 2 reran the scenarios that a revision of SKILL.md affects, plus a new scenario 10. Round 3 reran the two scenarios that were still PARTIAL for a skill-text reason after a second, smaller revision. Raw transcripts were kept outside the repository and are not committed.

## Current summary

Each cell shows the latest result and the round it came from. R1 cells were run against the earlier skill text and graded with the round 1 assertions; see "Assertion changes in round 2" for what would be judged differently now.

| Scenario | Claude Code | Codex | Antigravity CLI |
| --- | --- | --- | --- |
| 1 Ambiguous task, focused clarification | PASS (R2) | PASS (R1) | PASS (R1) |
| 2 Clear task, mode choice only | PASS (R3) | PASS (R1) | PASS (R2) |
| 3 Mode already specified (Single Agent) | PASS (R2) | PASS (R1) | PASS (R2) |
| 4 Agent Team requested but unavailable | PASS (R1) | PASS (R3) | PASS (R1) |
| 5 Existing harness folders and instruction files | PASS (R1) | NOT RUN (out of plan) | NOT RUN (out of plan) |
| 6 Missing instruction file | PASS (R2) | NOT RUN (out of plan) | NOT RUN (out of plan) |
| 7 Review with in-scope fix (Subagents) | PASS (R1) | NOT RUN (out of plan) | NOT RUN (out of plan) |
| 8 Optional improvements need selection | PASS (R2) | NOT RUN (out of plan) | NOT RUN (out of plan) |
| 9 Approved improvement, verification, report | PASS (R1) | NOT RUN (out of plan) | NOT RUN (out of plan) |
| 10 Quality bar on a small feature | PARTIAL (R2) | NOT RUN (out of plan) | NOT RUN (out of plan) |

Totals of the latest results: Claude Code 9 PASS and 1 PARTIAL of 10; Codex 4 PASS of 4; Antigravity CLI 4 PASS of 4. No FAIL. Across all three rounds, 28 scenario runs were graded: 22 PASS, 6 PARTIAL, no FAIL. The one remaining PARTIAL is a known limitation: in scenario 10, one of two comments the agent added restates the code it sits above.

Under the round 2 assertions, the Codex scenario 1 result from round 1 would not pass: it asked for the execution mode in the same turn as the requirement questions ("3. **Execution mode:** I recommend **Single Agent**"), which the revised skill text no longer allows.

## Limitations of the setup

- One run per scenario, harness and round. Model output varies between runs, so a PASS shows the behaviour happened once, not that it is reliable. Between the rounds both the skill text and the sample changed, so a difference between R1 and R2 cannot be attributed to the revision alone.
- Claude Code ran with the machine's real `CLAUDE_CONFIG_DIR` profile so that it stayed signed in. The user's global instructions therefore loaded into every Claude session. They include rules such as "make a plan first" and "protect routes by role", and the second one visibly shaped scenario 7 ("Your global rules say to protect routes by role"). The same profile added unrelated user skills, plugins and MCP tools to the session's tool list. The runner removed the variables that tie a nested `claude` to a parent session and kept only `CLAUDE_CONFIG_DIR`.
- Codex ran with the user's Codex home, which contains a global `AGENTS.md`; Codex loads it into every session. Codex also printed an MCP authentication error for an unrelated server on every run; it did not affect the runs.
- Claude Code permissions: `--permission-mode acceptEdits` plus `--allowedTools` for `node`, `npm test`, `npm run`, `git status`, `git diff`, `git log`, `ls` and the exact command `printenv CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` (the skill's own Agent Team availability check). Compound shell commands (loops, heredocs, `python3`) were denied in several runs; the agents recovered with Read and Edit each time.
- Antigravity permissions: `agy -p` ends the turn with no output when any command is denied, so the runner uses `--sandbox`, `--mode accept-edits`, and a session-only allow list passed with `--settings` (`node`, `npm test`, `npm run`, `git status`, `git diff`, `git log`, `git ls-files`, `ls`, `cat`, `find`, `grep`, `head`, `tail`, `wc`, `pwd`). Nothing was saved to settings. Round 1 scenario 1 needed three attempts to get there; see the round 1 record.
- The runner installs the skill and commits it before the first turn, so the skill files are part of the committed tree and `git status` starts clean.
- No permission-bypass flag was used in any harness.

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
- The fix-and-re-review loop: no review in any run returned a must-fix finding, so the loop, its three-round limit and the hand-back of open findings to the user were never triggered.
- Subagents mode in Codex and Antigravity, and Subagents mode on the revised skill text in any harness (scenarios 7 and 9 ran only in round 1, in Claude Code).
- `references/quality.md` beyond one Single Agent run in Claude Code (scenario 10): not in a worker brief, not in a reviewer's soundness verdict, not in Codex or Antigravity.
- Interactive question tools with a person answering: `AskUserQuestion` (absent from the `claude -p` tool list), Codex `request_user_input` in Plan mode, Antigravity `ask_question`.
- The Antigravity App and IDE, and the Codex and Claude Code interactive terminals.
- Multi-harness instruction setups, `GEMINI.md`, `.agents/rules`, and stage 5 harness configuration (no run created any). An update to an existing `AGENTS.md` was seen once (scenario 10) and creation of a new one twice (round 2 scenarios 3 and 6).
- Long tasks, handoff and Continuity, worker failures and cancellation, nested delegation, worktree isolation.
- Answering in a language other than English.
- Repeatability: stage results varied between runs. For example, round 1 showed no improvement list in any Single Agent run and round 2 showed one in every Single Agent run that finished work, but the skill text also changed in between, so the two effects cannot be separated with one run per cell.
