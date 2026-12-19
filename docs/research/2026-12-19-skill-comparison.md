# Improving dev-orchestrator after round 11

19 December 2026 · [Repository snapshot](https://github.com/SokpisethNhoeun/dev-orchestrator/tree/8cffb812f20f2bf8efb3cded2a6b7f1fad6bcc8f) · Pre-implementation findings

**Start with the question a user actually receives.** Keep clickable answers with one recommendation first. In a non-interactive run, make the numbered decision the final reply. Test that someone reading only that reply can answer every question without guessing. The next priority is a compact stage 8 checklist backed by a concrete example. Keep the existing independent reviewer.

## What the saved runs show

I compared 14 saved Codex turns from rounds 8–11 with the [scenario record](../../evals/RESULTS.md). Eight turns asked for a user decision. One turn asked two questions. The table counts turns, so a turn passes only if every question meets the check. I inspected the earlier messages separately from the last message and the saved final file.

| Round and scenario | What the user needed to decide | Waiting line | Numbered answers with one recommendation first in final reply |
| --- | --- | --- | --- |
| 8 · 13 | Mode for a feature | Yes | Yes |
| 8 · 2 | Additional todo fix | No | No, inline alternatives |
| 9 · 2 | Additional todo fix | Yes | No, only a pending choice |
| 10 · 5 | Additional tag validation | Yes | No, inline alternatives |
| 11 · 1, turn 1 | Roles and authentication | No | No, only the questions had numbers |
| 11 · 1, turn 2 | Mode after clarification | Yes | Yes |
| 11 · 2 | Additional todo fix | Yes | No, no numbered recommendation |
| 11 · 5 | Additional tag validation | Yes | Yes |

- **8/8** showed recommended-first options earlier in the event stream. **6/8** had the waiting suffix. **3/8** preserved the numbered answers and recommendation in the final reply. Both mode questions passed this last check. Only one of five improvement questions did.
- **8/8** final files matched the last streamed agent message after trimming whitespace. The missing details had already disappeared from that message. There is no evidence here that the [runner](../../evals/run-codex.sh) truncated it.
- No explicit file-change event followed the question in these turns. That observation alone cannot exclude all shell-based writes. Continue comparing the fixture diff and tests.
- The [existing example test](https://github.com/SokpisethNhoeun/dev-orchestrator/blob/8cffb812f20f2bf8efb3cded2a6b7f1fad6bcc8f/tests/validate.test.sh#L237-L252) checks the text shipped in two files. It cannot detect a shortened model response. Keep it and add a separate check for actual replies.

This is a retrospective diagnostic across changing prompts, with repeated fixtures and one Codex setup. It does not estimate future reliability. The direct Orca check confirmed button display and a returned selection once. A CLI replay cannot establish what an interactive user saw. This retrospective used saved runs. See [round 12](../../evals/RESULTS.md#round-12) for subsequent live tests.

## Techniques worth adapting

### 1. Preserve one decision through delivery

[gstack's plan review](<https://github.com/garrytan/gstack/blob/919b0d549f12725ac7c5fcc0931e1345308a1f46/plan-eng-review/SKILL.md.tmpl#L35-L53>) distinguishes a question that may already have reached the user from one that failed before delivery. [OpenAI's result-handling skill](<https://github.com/openai/codex-plugin-cc/blob/db52e28f4d9ded852ab3942cea316258ae4ef346/plugins/codex/skills/codex-result-handling/SKILL.md#L7-L19>) preserves required sections and separates factual findings from outstanding questions. Neither source demonstrates that this fixes our Codex failures.

**Proposed change** in [Questions](https://github.com/SokpisethNhoeun/dev-orchestrator/blob/8cffb812f20f2bf8efb3cded2a6b7f1fad6bcc8f/skills/dev-orchestrator/SKILL.md#L50-L64) and the [Codex reference](https://github.com/SokpisethNhoeun/dev-orchestrator/blob/8cffb812f20f2bf8efb3cded2a6b7f1fad6bcc8f/skills/dev-orchestrator/references/harness-codex.md). Prepare the question, ordered choices and recommendation once. Choose the delivery mechanism before sending.

| What happened | Next action |
| --- | --- |
| A person can answer interactively | Send the buttons once. Keep the recommendation in the first label. |
| The host accepted delivery and the answer is pending | Wait for the actual selection. Avoid a duplicate question or a default decision. |
| The host cannot take an answer or a call failed before delivery | End with the full numbered choices. Keep explanations above them. |
| The question was dismissed | Leave the decision open. Apply the existing skipped-question fallback. |
| The user selected an option | Carry forward that choice and ask only about unresolved decisions. |

For a single extra, two choices are enough. The current stage 8 text also mentions selecting, implementing all and adjusting. For one suggestion those can be redundant. Keep multi-select when several independent extras exist and the host supports it. Treat “finish without extras” as exclusive. If it is returned alongside a fix, resolve that conflict before editing.

Example for a non-interactive run, with the recommendation chosen for the situation:

> [■■■■■■■■□□] 8/10 Improvements: waiting for your choice
>
> The requested fix passes. The list still includes completed items. Should I fix the list too?
> 1. Finish the requested fix only (Recommended) — keep this change focused.
> 2. Fix the list too — update its filter and add a regression test.

**Failure test.** Give a grader only the final reply. Can the grader point to a number for each answer, identify exactly one recommendation per question and tell what remains pending? A question in an earlier event does not rescue a missing final menu in a headless run.

### 2. Ask only questions that can be answered now

Matt Pocock’s [grilling skill](<https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/productivity/grilling/SKILL.md#L6-L26>) groups independent decisions and postpones dependent ones. The [grill-me entry point](<https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/productivity/grill-me/SKILL.md>) delegates to that underlying skill. The useful part for us is the dependency rule, without a new tool or an extended interview.

Keep the current one-to-three question limit. If roles and authentication are independent, ask both together with separate choices. If a follow-up depends on choosing local accounts, hold it until the user picks local accounts. For text fallback, label questions A and B and number the answers within each, so a reply such as `A1 B2` is unambiguous. Do not ask for mode in that same round.

**Failure test.** In scenario 1, choosing an existing identity provider must not trigger a question about local password rules. Include a second case with two independent questions to catch unnecessary extra turns.

### 3. Keep the input probe and require a short account of what it covered

[Anthropic’s grader](<https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/agents/grader.md#L35-L74>) requires evidence and challenges weak assertions. [Microsoft’s scenario file](<https://github.com/microsoft/skills/blob/a50fc3f32c922763fef923d8ce4623fd5badbf73/tests/scenarios/azure-ai-projects-py/scenarios.yaml#L9-L36>) defines expected and forbidden patterns together. Apply those ideas to behavior and visible output separately.

In [stage 8](https://github.com/SokpisethNhoeun/dev-orchestrator/blob/8cffb812f20f2bf8efb3cded2a6b7f1fad6bcc8f/skills/dev-orchestrator/SKILL.md#L208-L236), keep the disposable wrong-type probe. It surfaced the tag defect in rounds 10 and 11 after the earlier generic checks missed it. Ask for three compact lines before the decision, grouping related checks so small tasks stay brief.

| Line | What to include |
| --- | --- |
| Inputs and effects | One concrete input and observed effect, or a code trace if execution has side effects. |
| Failures and coverage | Empty or failing path, what tests cover and any meaningful untested behavior. |
| User workflow and scope | Missing action or optional finding, what was set aside and why. State uncertainty when something was not checked. |

A fixture should fail if a neighboring bug is silently fixed, if a required defect is offered as an optional extra, or if a clean control receives a fabricated issue. Use a second fixture with different names and data types. A solution that only learns to mention tags is too narrow.

### 4. Review the right snapshot before adding reviewers

Matt Pocock’s [code review](<https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/code-review/SKILL.md#L6-L32>) establishes the comparison point and includes untracked files. [gstack review](<https://github.com/garrytan/gstack/blob/919b0d549f12725ac7c5fcc0931e1345308a1f46/review/SKILL.md.tmpl>) also checks the base and reads untracked files. Our [delegation guide](https://github.com/SokpisethNhoeun/dev-orchestrator/blob/8cffb812f20f2bf8efb3cded2a6b7f1fad6bcc8f/skills/dev-orchestrator/references/delegation.md) already separates author and reviewer and requires re-review. The missing piece is an explicit statement of **which version** received the verdict.

For existing work, capture the base revision, staged and unstaged paths, and relevant untracked paths before editing. Distinguish the user’s existing work from this task’s changes. Give the reviewer the target and requirements. If reviewed content changes before the verdict arrives, recheck the affected content. A path list alone cannot detect changes within a file. Keep review-only tasks read-only, and retain automatic in-scope fixes when the user requested repairs.

Pocock’s [implement-spec](<https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/implement-spec/SKILL.md>) also schedules work as prerequisites clear. Borrow that ordering in delegated mode. Automatic branches, worktrees, tracker changes or additional agents would exceed the needs of this portable skill.

**Why retain one reviewer by default in delegated modes?** gstack’s [preregistered comparison](<https://github.com/garrytan/gstack/blob/919b0d549f12725ac7c5fcc0931e1345308a1f46/docs/evals/ship-panel-plain-reads-prereg.md>) and [results](<https://github.com/garrytan/gstack/blob/919b0d549f12725ac7c5fcc0931e1345308a1f46/docs/evals/ship-panel-plain-reads-results.md#L18-L37>) evaluated 30 planted-bug cases three times per condition. The authors reported the following results.

| Model | Single plain read | Review panel | Cost per run, single → panel |
| --- | ---: | ---: | ---: |
| Claude Opus 5.5 | 38/90 | 71/90 | $0.66 → $1.60 |
| GPT-6.2 Sol | 46/90 | 58/90 | $0.50 → $1.19 |

The single-read comparison was secondary. The primary comparison against two reads plus another model was inconclusive. The Sol single-read comparison also had an interval crossing zero. A network rule affected Sol trials and the secondary judge failed calibration. These are the authors’ results on their own cases. They do not measure our existing reviewer. A [separate small study](<https://github.com/garrytan/gstack-evals/blob/2edf417597fd29b5468b00a08f513636854153b2/wiki/board/2026-12-14-shipping-eff-stage0-overhead-stop.md#L24-L38>) found matching outcomes on 12 selected tasks at much higher workflow cost. This supports measuring overhead before expanding the default.

### 5. Separate product correctness, user control and presentation in the scorecard

[Anthropic’s skill creator](<https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/SKILL.md#L169-L205>) compares revisions against a saved old version. Its [aggregation script](<https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/scripts/aggregate_benchmark.py>) tracks variation, time and tokens. [OpenAI’s evaluation design](<https://github.com/openai/plugins/blob/9eb71b6f05d57134d5f7ec35875f9e6bf0338eb4/plugins/plugin-eval/references/technical-design.md#L117-L156>) separates check status and evidence from cost metrics. [OpenAI’s skill evaluation guide](https://developers.openai.com/blog/eval-skills) shows how to start with deterministic checks over traces.

Keep the historical grades. Add independent fields for task correctness, scope and consent, decision delivery, progress, reviewer evidence and cost. Use pass, fail, not applicable or unobserved per field. A missing menu and an unauthorized edit deserve different priorities even if both currently produce a partial grade.

The current core is 282 lines and 4,615 whitespace-delimited words. The Codex reference adds 1,966 words. These are file sizes, not token usage. Replace duplicated wording before adding long examples. Keep runtime-specific details in the harness file.

## Proposed order of work

1. **Offline first.** Replay the eight decision turns above. Store small sanitized positive and negative examples in tests rather than private transcripts. Include a pending acknowledgement, a question with unnumbered choices, a summary with no options, a grouped question, a valid numbered menu and conflicting selections. Check what the user receives separately from what the stream contains.
2. **Change one behavior.** Compare the current revision against a delivery-only revision on scenarios 1, 2, 5 and 13. Use identical fixtures, the same model and effort, and alternate run order. Three repeats per version give 24 scenario runs before conditional turns. This is a pilot, not a reliability guarantee. Start with the offline tests because live runs consume quota.
3. **Check regressions.** Require no premature edits, no substituted mode, no silent optional fix and no duplicate interactive prompt. Compare final-choice completeness per decision type. Check the small-task override hint and feature-mode question on opposite sides of the size rule. Review any regression before adopting the candidate.
4. **Then test checklist and review changes separately.** Use scenario 5 plus a clean control, scenario 9 for approved work, and scenario 12 plus a changed-during-review case. Simulate three failed fix rounds in an isolated test before paying for a live stress test. Keep simulated evidence distinct from actual model behavior.
5. **Verify each host separately.** Repeat a real button selection and a dismissal where interactive testing is possible. Rerun Claude Code when its quota permits. Keep Antigravity results separate until it can run. A successful Orca display does not establish behavior in every host.

The linked GitHub files use pinned revisions. The local counts come from the saved runs, not from rerunning external projects or their benchmarks. This report describes the baseline before implementation.
