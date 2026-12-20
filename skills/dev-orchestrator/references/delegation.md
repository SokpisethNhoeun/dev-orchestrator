# Delegating work

Read this when the user selected Agent Team or Subagents. It covers what to hand a worker, what to require back, and how to keep parallel work from colliding. The harness reference file says which tool actually starts a worker.

## Contents

- The worker brief
- What a worker returns
- Role briefs
- The review loop
- File ownership
- Decisions and questions
- Failures, changes and cancellation

## The worker brief

Check whether the session passes history to workers. Prefer isolated context for independent review. Avoid inheriting the author's conclusions where supported. If isolation is unavailable, disclose limits on independence. Write each brief so a capable engineer with no context could do the assignment well, and fill in every field. Use "none" when a field does not apply, so the worker knows it was considered.

```
Assignment ID, acceptance IDs and scope:
  Include risk, relevant dependencies and any user restrictions.
Objective:
  The result you want and what it is for.
Relevant context:
  What the project is, what you already found, and where to look
  (paths, not pasted files).
Confirmed requirements:
  Decisions the user made that bind this assignment, in their words
  where wording matters.
Owned files or areas:
  What this worker may change. Everything else is read-only for it.
Read-only or editing permission:
  State one. Investigators and reviewers are read-only.
Dependencies:
  What must exist first, and who else is working on what.
Constraints:
  Project conventions, things not to touch, actions that need
  confirmation, limits on scope, and the items from
  references/quality.md that apply to this assignment.
Completion criteria:
  What observable state means done, including the checks to run.
Required return format:
  See below.
```

A brief describes one assignment. Point to files by path and state the decisions that bind this assignment; do not paste the conversation, the whole plan or file contents into it. Pasted history stays in both contexts for the rest of the task and buries the assignment under material the worker does not need.

Say what is difficult about the assignment when you know. If there is an obvious approach that is wrong for this project, name it and say why, so the worker does not solve an easier problem and report success.

When the user answers a question after workers have started, send the decision to every worker it affects.

## What a worker returns

Require this shape so that results can be compared and integrated:

```
Changes or findings:
  What was actually done or learned.
Locations:
  File paths with line numbers, or sources for findings.
Checks performed:
  Each command or check and its real outcome: passed, failed,
  skipped, or could not run.
Verified versus assumed:
  Which statements were confirmed directly and which are inferences.
Unresolved:
  Open issues, and decisions that need the coordinator or the user.
```

Ask for a short report: locations and outcomes, not pasted file contents. The detail lives in the files and the diff, where you will read it anyway.

Treat a returned report as evidence to inspect, not as a result to forward. Open the changed files, rerun the important checks yourself, and verify more closely where the stakes are higher. A worker can report success on something it did not finish.

## Role briefs

These are starting points for the Objective and Constraints fields. A role is a way to shape an assignment. It becomes an agent only when the harness actually starts one for it.

**Investigator** (read-only). Map how the relevant code works, where the change belongs, and what could break. Returns file locations, the existing conventions to follow, risks, and open questions. Changes nothing.

**Implementer** (edits its owned area). Builds one work item to the confirmed requirements using the project's existing patterns. Stays inside its owned files, adds no unrelated changes, runs the checks named in its completion criteria, and reports anything it had to leave unfinished.

**Tester** (edits test files it owns, or read-only). Exercises the behavior the user asked for, including the edge cases that matter, and runs the project's existing suites for regressions. Writes tests that would fail if the behavior broke, not tests that restate the implementation. Reports real command output.

Use specialist roles only for distinct risks. A software architect maps boundaries and dependencies. Frontend, backend and database engineers own separate agreed files and interface contracts. A QA engineer covers regressions. Security, UI/UX, performance and documentation reviewers inspect relevant evidence without editing. Combine roles for small tasks while keeping authors separate from independent reviewers.

**Reviewer** (read-only). Compares the change with the original requirements and the existing behavior. Returns two verdicts, each pass, fail or unverified with evidence. Pass allows optional findings. Fail needs a confirmed blocker. Use unverified for missing essential evidence:

- Requirements: everything that was asked is present and works, and nothing unrequested was added.
- Soundness: no blocking defect in behavior, safety or the applicable quality checks. Explain residual risk separately.

Each finding has a location, the relevant excerpt with secrets redacted, a concrete failure scenario, and a rating:

- Must-fix: if the change ships as it is, a requirement is unmet, behavior that worked before breaks, data is lost or corrupted, or a security or permission hole is open.
- Optional: everything else, including any finding whose only claim is that the code could be better.

For missing behavior, quote the requirement and identify where it should be implemented. Mark unsupported concerns as unconfirmed and investigate before treating them as blockers.

Ask the reviewer to end its report with what it looked at and set aside, one line each with the reason. You rule on each of those lines, so nothing is dropped without you seeing it.

Give a reviewer the requirements and the diff, not your own conclusion about the change, so its reading is independent.

## The review loop

Choose a reviewer who did not write the code. Give the reviewer the base revision and a read-only snapshot or content identifiers covering staged, unstaged and relevant untracked work. Identify pre-existing changes separately. Include additions, deletions and renames. Do not stage files to capture them. In a repository without a commit, compare to the initial contents.

Have the reviewer identify what they actually read with both verdicts. Match that evidence to the current content before accepting it. A changed file at the same path invalidates the affected review, even when the branch tip did not move. If the snapshot cannot be confirmed, report the limitation and obtain a fresh review instead of claiming a pass.

1. For a review of existing work, send the original change before anyone edits it. For new work, after an implementer finishes a work item and you have looked at the result, send it to a reviewer with the requirements for that item and the location of the change. While the reviewer runs, do not edit the files under review; wait for its report.
2. For read-only work stop the repair loop here. Otherwise confirm each must-fix against the cited code or missing requirement. A confirmed, authorized in-scope repair goes back to the implementer, or to you if the fix is small. After the fix, rerun the affected checks and have the reviewer look again at what changed.
3. Optional findings do not block the item. Keep them as candidates for the improvements stage.
4. An editable item is verified when both verdicts pass and required checks pass. Report missing essential evidence as unverified. For read-only work deliver findings, including failures, without repair.
5. If an item still fails after three fix rounds, stop the loop and take the open findings to the user with what was tried.

When the task had several work items, finish with one review of the combined change. Items that pass separately can still conflict once integrated.

Scale this to the task. One small item needs one reviewer and one pass, not a reviewer per file.

## File ownership

Each shared file has one active writer at a time.

- Split work along file or module boundaries where possible.
- When two items need the same file, run them one after the other, or give the file to one worker and have the other send it the needed change.
- Isolated workspaces (separate worktrees or branches) allow parallel edits to the same file only when one named owner is responsible for integrating them. Otherwise serialize.
- You own integration. Read the combined diff before verifying.

## Decisions and questions

Workers do not ask the user product questions. They return the question to you with what they found; you combine overlapping questions and ask the user once. A worker that hits an unresolved product decision stops the part that depends on it and finishes the rest.

## Failures, changes and cancellation

- Track ID, owner, allowed paths, dependencies, state, next checkpoint and evidence. Before dispatch check the queue for duplicate work or conflicting ownership. Reserve capacity for review.
- Set a check-in point appropriate to the job. A wait timeout alone is not failure. Inspect status and ask for progress when overdue. If stalled, stop the worker when supported. Confirm inactivity or isolate its workspace before reassigning. Inspect partial files and verify completed portions. Give the replacement only the unresolved scope.
- Resolve disagreements by checking requirements, actual code and a discriminating test. Ask the user only about genuine product tradeoffs. Record the decision and notify affected workers.
- On changed requirements pause affected work and invalidate stale evidence. On cancellation stop dispatch and active workers. Report partial changes and unresolved writers. Keep shared state current in Agent Team mode.
- Integrate and preserve results before releasing finished sessions where supported. Keep the independent reviewer available for rechecks. Avoid deleting user-owned worktrees or branches.
