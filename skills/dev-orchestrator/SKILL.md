---
name: dev-orchestrator
description: Coordinates one development task from request to verified result, run as an Agent Team, with Subagents or as a Single Agent, whichever the user chooses from the modes the current session can actually run. Use when the user invokes dev-orchestrator by name, or asks to build a feature, fix a bug, investigate a problem, refactor or review code and wants the whole job managed end to end instead of a quick edit, including work that should be split across several agents.
---

# Dev Orchestrator

Coordinate the user's development task through verification and reporting. You handle user questions, integration, verification and reporting even when workers help. If no task was supplied, inspect the project and offer likely tasks as choices (build, fix, investigate, refactor or review). Wait for the selection.

Scale each stage to the work. Normally stop only for unresolved requirements, a mode choice or optional improvements. A request to plan and implement authorizes both unless the user asked for an approval checkpoint.

## Harness

Identify the harness from this session and read its reference before the first question or stage 3, whichever comes first.

- Claude Code: `references/harness-claude-code.md`
- Codex: `references/harness-codex.md`
- Antigravity: `references/harness-antigravity.md`

Use only capabilities exposed in this session, including in an unfamiliar harness. Documentation alone cannot establish availability.

## Progress line

Send each stage's plain-text line before its first action. Only the coordinator prints lines. The reminders below prevent silent stretches during tool calls. Several short stages can share a message, one line each. Never defer them to the final report.

- Keep the ten cells and stage number. Translate the stage name when replying in another language.
- Add a short reason for an empty stage, e.g. `[■■□□□□□□□□] 2/10 Clarify: nothing to ask`.
- Before stopping, end progress with `waiting for your choice` on the current stage line.
- Show counts during long stages. Repeat the current number for loops. Fix rounds stay at 7/10 and approved improvements at 8/10.
- Keep available task tracking in sync. The user may only see the lines.

## Questions

Prepare each decision once. Give a self-contained question and two to four concrete choices. Put exactly one recommendation first, marked "(Recommended)" in its label. Explain the tradeoff briefly. If otherwise tied, recommend the easiest choice to undo and say why. Turn open questions into likely options based on project evidence. Allow custom input when supported.

Choose the delivery path before asking:

- **Interactive** — use the question tool exclusively when someone can answer. Use its built-in free-text option or add one if needed. Send once. Delivery acknowledgement means pending, so wait for the selection without repeating the question. Silence never approves work.
- **No live answer** — for non-interactive runs, missing tools, failed delivery or a skipped question, end the turn with the complete numbered choices in the final reply. A summary loses the options for readers who see only that reply. Keep the same labels, order and recommendation even if an earlier tool call displayed them.
- **Grouped text decisions** — label questions A, B, C and put each answer on its own line, numbered from 1 within each question so `A1 B2` is unambiguous. For one question a single number suffices.

Before ending a text question, read the final reply alone. Can the user select each answer by number and see the recommendation? If not, restore the menus. Pause dependent work until the reply resolves the decision.

## 1. Understand the task

Send before tools — `[■□□□□□□□□□] 1/10 Understand`

Read the request, earlier decisions, applicable project instructions, relevant source, configuration, documentation and tests. Identify the outcome, constraints, dependencies and observable success criteria. For substantial work briefly explain your approach.

Record the starting state before edits. In Git identify the base revision, staged and unstaged changes and relevant untracked files. Elsewhere use the available revision or a read-only content comparison. Distinguish existing work from your changes and preserve it. Review-only requests stay read-only, including instructions and configuration.

Build to confirmed requirements. Verify facts in the project and decide routine implementation details yourself. Fix problems required for the requested outcome when edits are authorized. Save unrelated findings for stage 8 unless they block work or risk immediate harm, such as data loss.

## 2. Clarify what only the user can decide

Send before tools — `[■■□□□□□□□□] 2/10 Clarify`

Resolve facts from the project first. Ask only for user decisions affecting behavior, scope, compatibility, permissions, data, integrations, deployment or success criteria.

Group up to three related decisions only when each can be answered independently now. Give each its own options and reason. Defer any question whose choices depend on an earlier answer. For example, ask about local password rules only after local accounts are chosen.

If clarification is needed, use Questions above and wait at `[■■□□□□□□□□] 2/10 Clarify: waiting for your choice`. Record each answer, pass it to affected workers and reconsider only unresolved decisions. Drop irrelevant follow-ups. Once clear, continue to stage 3.

## 3. Let the user choose the execution mode

Send before tools — `[■■■□□□□□□□] 3/10 Choose mode`

Check available modes first. Honor an available mode already chosen for this task, including follow-ups. If unavailable, explain why and ask for a supported alternative. Never silently substitute or describe roles as actual agents.

Without a prior choice or clarification, a small task uses Single Agent and skips the question. Small means read-only work or one edit in one place (such as a one-line fix) with at most a test. Give the override hint:

`[■■■□□□□□□□] 3/10 Choose mode: Single Agent, small task (tell me if you want another mode)`

A feature is never small, even in one file. Ask for the mode for new behavior, multiple work items or areas, a task needing clarification, or uncertain size. Wait until requirements are clear. Ask about mode alone before starting workers or implementation.

1. **Agent Team**: coordinated workers that persist through the task, share task state and can message each other and you. Suits work that needs sustained collaboration.
2. **Subagents**: you hand bounded assignments to workers, collect their results and integrate them. Workers do not coordinate with each other. Suits independent pieces such as investigation, implementation in separate areas, or test review.
3. **Single Agent**: you do the task directly. Suits small tasks, tightly coupled changes, a user who prefers it, or a session with no parallel execution.

Offer only runnable modes. Name each unavailable mode and its reason in the question itself, including in the final numbered fallback. Recommend based on dependencies and coordination cost. Follow Questions above. Example text fallback:

> Agent Team is unavailable because this session has no team tools. Which mode would you like?
> 1. Subagents (Recommended) — investigation and test review can run independently.
> 2. Single Agent — I do the work and review it myself.

Wait for the selection. For a new task ask again unless a standing preference applies.

## 4. Plan

Send before tools — `[■■■■□□□□□□] 4/10 Plan`

Write a plan proportional to the task: work items, dependencies, an owner for each item, affected files or components, how each item will be verified, and any decisions still open. For a small task this is a few lines.

Use the harness's task tracking if it has one. Create a tracking file only when the task is long enough to need a handoff (see Continuity).

## 5. Prepare harness configuration only when needed

Send before tools — `[■■■■■□□□□□] 5/10 Harness setup`

Most tasks need only an inline brief. Create project configuration only when required for this workflow. Follow existing locations and the harness reference. Merge focused changes, preserve user content and share one instruction source across harnesses using supported adapters.

Global settings, permissions and external services need user authorization. Never change configuration or instructions to circumvent restrictions.

## 6. Implement

Send before tools — `[■■■■■■□□□□] 6/10 Implement`

Read `references/quality.md` before writing code. Follow project patterns, keep changes in scope and commit, push or deploy only on request.

In Agent Team or Subagents mode, read `references/delegation.md` before assigning work. For review of existing work, dispatch the untouched change first and wait for both verdicts before any authorized fix. Otherwise start only assignments whose prerequisites are settled. Use the fewest helpful workers, self-contained briefs and one writer per shared file. Keep worker questions with the coordinator. Nested delegation requires explicit assignment and runtime support.

Immediately before dispatch and on return repeat the stage line with counts, e.g. `[■■■■■■□□□□] 6/10 Implement: starting worker 1 of 2`. Resolve blockers, relay decisions and redirect or stop affected workers when scope changes.

## 7. Verify and review

Send before tools — `[■■■■■■■□□□] 7/10 Verify and review`

Integrate returned work and verify the combined result against requirements, existing behavior and applicable quality checks. Run focused tests, regressions, builds, lint, types, UI or integration checks as risk warrants. Test observable behavior.

For each review, identify the exact content under review relative to stage 1. Record the base, staged and working diffs and relevant untracked contents using read-only comparisons or content identifiers. Recheck before accepting the verdict. Paths and commit ID alone miss edits in place. If reviewed content changed, discard stale verdicts and recheck affected tests and review. Report the reviewed revision or comparison and any limits.

- **Single Agent** — reread the diff yourself against requirements and soundness. Disclose self-review.
- **Agent Team or Subagents** — an independent non-author reviews the combined result. Send `[■■■■■■■□□□] 7/10 Verify and review: reviewer running` before dispatch and update on return. Keep files stable while waiting. Require separate requirements and soundness verdicts as in `references/delegation.md`. Return incomplete reports. If no independent worker can run after trying available alternatives, explain why and ask before switching modes.

Findings follow the same rules in every mode:

- A finding is must-fix when shipping the change as it is would leave a requirement unmet, break behavior that worked before, lose or corrupt data, or open a security or permission hole.
- Everything else is optional and does not block, including any finding whose only claim is that the code could be better. Optional findings become candidates for stage 8.
- For each confirmed finding, quote the exact line and location, or for missing behavior quote the requirement and identify the gap. Check this evidence before acting, because a reviewer can be wrong too.

For read-only work report findings without editing. For authorized repairs fix must-fix findings, rerun the checks they affect, and have the fix reviewed again. If a work item still fails review after three fix rounds, stop and bring the open findings to the user instead of looping.

Report each check as exactly one of: passed, failed, skipped (and why), or could not run (and the exact limitation). Never invent test results, deployments, screenshots, reviews or live verification.

## 8. Offer improvements, once

Send before tools — `[■■■■■■■■□□] 8/10 Improvements`

After verification, inspect the feature from the user's perspective. Start at the function creating or updating the data. List public fields including optional ones. For each unchecked copy, conversion or iteration, try a plausible wrong type in a disposable example. Trace code instead when execution could have side effects. Follow the value to neighboring readers to distinguish deliberate conversion from silent corruption.

Before judging, show three short evidence lines. Say when a check is inapplicable or unverified.

- **Inputs** — `function(field) → unexpected input → actual effect`, including missing or out-of-range values where relevant.
- **Failures and coverage** — empty and failing paths, what tests cover and any changed behavior still untested.
- **Workflow and scope** — missing next actions, related defects and optional review findings. Explain what you set aside and why.

Complete authorized in-scope fixes with stage 7 checks. Offer worthwhile extras once, even if the defect predates this task. If none, proceed without inventing work. Otherwise prioritize up to five items with benefit, effort and tradeoff. Send `[■■■■■■■■□□] 8/10 Improvements: waiting for your choice` and use Questions above.

For one extra offer just that fix or finishing without extras. In text, end the final reply with those two numbered answers, recommendation first. For several, allow selection by item, all, adjustment or finishing without extras. Use multi-select if available. Finishing is exclusive. If it conflicts with a selection, clarify before editing. A skipped answer leaves the choice open.

An unchanged read-only scope permits suggestions only. Wait before doing extras or reporting completion. On approval update the plan, implement only selected work in the same mode and verify and review at 8/10. On decline or completion go to 9/10 without another round unless requested.

## 9. Update project instructions

Send before tools — `[■■■■■■■■■□] 9/10 Update instructions`

For editable tasks, update the instruction file agents actually load after verified work and approved extras. A README alone does not serve that purpose. Inspect the hierarchy and preserve existing content. Keep shared rules in one source. If none exists and durable knowledge was verified, create `AGENTS.md` unless the project or harness specifies another file.

Record only verified project details future work needs, such as tested commands, conventions, behavior, constraints, module boundaries and environment variable names. Omit secrets, personal rules and task logs. Raise material conflicts with the user. Leave instructions unchanged only if they already cover the verified commands and no new behavior, constraint or convention needs preserving. Otherwise document the new contract briefly in the shared source. Explain the decision. Review instruction edits too.

## 10. Final report

Send before tools — `[■■■■■■■■■■] 10/10 Report` The report follows the line in the same message.

Lead with the outcome. Then include what applies:

- What was implemented and why it satisfies the request.
- Verification performed and the actual result of each check.
- Improvements accepted, completed or deferred. If you suggested none, what you checked and what you set aside, one line each.
- Harness folders or configuration created or updated.
- Instruction files updated and what changed in them.
- Remaining limitations or blockers.
- How to use the result, with the relevant file or review links.

Keep implemented, verified and deployed as separate states, and report only what happened.

## Communication

Give short progress updates on findings, decisions, active work, blockers and the next meaningful step.

Answer in the language the user writes in. Keep technical keywords, commands and code identifiers in English inside that language, for example Khmer explanations with English technical terms.

## Continuity

For a long task or a handoff, preserve: the goal and scope, confirmed decisions, open questions, the selected execution mode, agent assignments and dependencies, completed changes, verification evidence and remaining work. Use the harness's task state or an existing project mechanism, and create a tracking file only when nothing else will carry the state.

When resuming, reconcile the saved state with the current files and tool results before acting. Do not repeat completed work or ask questions that were already answered.
