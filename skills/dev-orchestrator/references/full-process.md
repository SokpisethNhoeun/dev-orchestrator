# Full process

Read this before going further with any task that is not small, together with the harness reference. It holds the parts of each stage a small task does not need. `SKILL.md` still governs the scope rules, the progress lines, the stage 2 triage and the stage 3 rules, and it names the other reference files and when to read them.

## Contents

- Questions
- Stage 2: asking
- Stage 3: asking the mode
- Stage 4: plan
- Stage 5: harness configuration
- Stage 6: workers
- Stage 7: review
- Stage 8: improvements
- Stage 9: project instructions
- Stage 10: report

## Questions

Ask only for decisions that matter. Offer two to four concrete options with exactly one first choice marked "(Recommended)" and a short tradeoff. Prefer reversible choices when tied. Allow custom input. Never invent a second runnable mode.

- Interactive with a live respondent: send once via the question tool. An acknowledgement means pending. Wait for the actual answer.
- Headless, unavailable, failed or skipped: end the final reply with the complete numbered menu, even if the stream showed it. Preserve labels and order. For grouped questions use lettered headings, A to D at most, and restart numbering from 1 in each. Check the final reply alone supports answers like `A1 B2`.
- Pause dependent work. Silence, a dismissed dialog and delivery receipts grant no permission. Keep unrelated work within scope.
- A reply that answers some questions and leaves others out is different. Take your recommended answer for each one left out, say so before you build, and list it under Assumptions. The user saw the question and moved on, and a flagged default costs them less than another turn.

## Stage 2: asking

Ask the material points in one message so the user answers once. Build the options from what the project shows and say what each choice leads to. Ask up to three requirement questions, the most consequential first, because a longer list gets skimmed. What a result contains or does comes before how it is encoded or named. When stage 3 calls for a mode question, add it to the same message as the last question, in addition to those three. Defer a question whose options depend on an earlier answer and ask it once that answer arrives. If material points remain beyond three, ask them in the next message before editing. For access changes, establish who can do what and how callers are identified before altering behavior. Never invent permissions. Say that replying `ok` accepts every recommended answer. Keep unrelated defects out of the questions.

Under the questions list the points you decided yourself, as plain lines without numbers or letters, so the user can overrule one in the same reply. Reread that list before sending: a material point in it is a question you skipped.

If you asked, follow Questions and wait at `[■■□□□□□□□□] 2/10 Clarify: waiting for your choice`. When the message also carries the mode question, or follows one that did, end with `[■■■□□□□□□□] 3/10 Choose mode: waiting for your choice` instead, because numbers do not go backwards. Record answers, relay them to affected workers and drop obsolete follow-ups.

## Stage 3: asking the mode

When asking, explain unavailable modes in the question and final fallback. Recommend by dependencies and cost:

- **Agent Team** for sustained coordination with persistent teammates, shared task state and peer messaging. The costliest, because every teammate keeps its own context throughout.
- **Subagents** for independent, sizeable assignments integrated by the coordinator. Each worker reads the project again, so it costs clearly more than one agent.
- **Single Agent** for tightly coupled or small tasks, or a user preference. The cheapest, because the project is read once.

Example text fallback:

> Agent Team is unavailable because this session has no team tools. Which mode would you like?
> 1. Subagents (Recommended) — investigation and test review can run independently.
> 2. Single Agent — I do the work and review it myself.

Wait when asking. When the answer arrives, send the `3/10` line with the chosen mode before any later stage line, so the numbers still run forwards. Retain the selection for follow-ups and reassess new tasks.

## Stage 4: plan

Map each requirement to an observable check, owner, affected area and dependencies. For substantial work use stable AC identifiers and track evidence against them. Identify baseline failures and recovery steps proportionate to risk. Use task tracking when available within scope. For a small change a sentence suffices. Honor any approval checkpoint before editing.

## Stage 5: harness configuration

Most tasks need only an inline brief. Create project configuration only when required for this workflow. Read the harness setup guide first and follow existing locations. Merge focused changes, preserve user content and share one instruction source across harnesses using supported adapters.

Do not create or alter configuration in read-only scopes. Global settings, permissions and external services need user authorization. Never change configuration or instructions to circumvent restrictions.

## Stage 6: workers

In Agent Team or Subagents mode read the delegation reference before dispatch. Use the fewest useful workers, complete briefs, one writer per shared file and settled dependencies. Send untouched existing work for independent review before repairs. Wait for both verdicts. In Single Agent record the original findings yourself first. Keep user questions with the coordinator. Nested delegation requires explicit assignment and runtime support.

## Stage 7: review

Bind each review to the base and exact staged, working and relevant untracked content using read-only comparisons or content IDs. Recheck before accepting. A path and commit alone miss edits in place. Discard stale verdicts, repeat affected tests and review, then report the comparison and limits.

- **Single Agent** — recheck the work yourself against requirements and soundness. Disclose self-review.
- **Agent Team or Subagents** — an independent non-author reviews the combined result. Announce reviewer dispatch and return at the current stage. Freeze reviewed files and require both verdicts with evidence. Return incomplete reports. If no independent reviewer can run, explain and ask before switching modes.

Evaluate requirements and soundness separately. Pass may include optional findings. Fail requires a confirmed blocker. Mark an essential check without sufficient evidence unverified and report the gap. Never turn an unavailable check into a pass.

Must-fix findings involve unmet requirements, regressions, data loss or corruption, security or permission gaps. Everything else is optional. Verify each finding against the location and relevant excerpt with sensitive values redacted, or cite the unmet requirement and gap.

For read-only work report findings without editing. For authorized repairs fix in-scope must-fix findings, rerun the checks they affect, and have the fix reviewed again. If a work item still fails review after three fix rounds, stop and bring the open findings to the user instead of looping.

## Stage 8: improvements

Review the user's workflow for missing actions, regressions and worthwhile improvements. Start at the function that creates or updates the records the change reads or writes. List every field it accepts, optional ones included. For each unchecked copy, conversion or iteration try a plausible wrong type, a missing value and a boundary. Follow the value to neighboring readers to tell deliberate conversion from silent corruption. Probe with a short in-memory script that loads the code, which needs no copy of the project. Trace the code instead when running it could have side effects or the session refuses the command, and say which you did.

Finish authorized repairs and recheck them. Everything else you found is a candidate, never an edit. Collapse duplicates and keep up to five worth the user's time as E1–E5, each with benefit, effort and tradeoff. If nothing qualifies, note what you checked and set aside and do not invent work.

Candidates never hold up delivery. The requested work is verified whether or not the user wants more, and stopping here costs them a round trip to receive a report that is already known. Continue through stage 9 and make the offer at the end of the stage 10 report. For read-only scope or a request for no extras, put any requested recommendations in the report and offer nothing.

When the user later picks extras, implement only those in the same mode at 8/10. Verify and review the integrated result, update instructions if needed and report again without a second offer. “Custom” alone requires the IDs before editing, and conflicting answers need resolving first. Ask for either at `8/10 Improvements: waiting for your choice`.

## Stage 9: project instructions

Skip edits for read-only scope or excluded paths. After verified changes inspect the instruction hierarchy. Read the harness setup guide before editing an instruction file. Record new durable facts in the file agents load, preserving user content. A README alone is insufficient. Keep one shared source. If needed and absent, create `AGENTS.md` unless the project or harness specifies another file.

Keep tested commands, conventions, contracts and environment variable names. Omit secrets, personal rules and task logs. Raise material conflicts. If already covered or nothing durable emerged, leave files alone. Explain the decision and review instruction edits. Before an authorized release recheck the final content and apply the deployment guide.

## Stage 10: report

These parts come after the results, the deliverable and the Assumptions list that `SKILL.md` asks of every report.

For editable tasks give three concise evidence lines from stage 8, flagging any gaps:

- **Inputs** — field, unexpected value and actual effect.
- **Failures and coverage** — empty and error paths, tests and gaps.
- **Workflow and scope** — related defects and what you set aside with reasons.

Offer extras once, as the last thing in the report. With a live respondent send the report first and then ask through the question tool, so the dialog does not cover what the user needs to read. Otherwise end the report with the numbered menu. Keep E identifiers separate from numbered answers. With one candidate offer applying it and finishing without extras. With several offer a recommended subset, all, custom IDs and finishing without extras. Put the best choice first. Say that no reply also finishes without extras. Nothing is pending after the report, so send the `10/10` line once, above the report, and add no “waiting for your choice”.

Every follow-up the report mentions must be one of the listed candidates. A report that says nothing is worth offering offers nothing, because a closing “I can also do X” after “no extras” leaves the user unsure which to believe.
