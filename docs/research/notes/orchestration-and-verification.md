# Orchestrating coding work across one or several agents: delegation, review, verification and progress reporting (state as of 20 December 2026)

Scope note: Gathered 20 December 2026. Each source carries its date, or "undated" for living documentation pages read on that day. Vendor documentation pages (code.claude.com, platform.claude.com, learn.chatgpt.com, antigravity.google) are living documents with no publication date. Treat them as "as read on 2026-12-20". Quotes are verbatim unless marked as a paraphrase. Inferences are kept in the "Inferences" subsections. Some fetched text came from a summarising fetch tool. Where that tool's paraphrase could not be told apart from the page's own words, the finding says so.

## 1. Anthropic: when multiple agents help or hurt, published numbers, and how to write a delegation brief

### Takeaway
Anthropic's numbers are about research, not coding. Agents use about 4x the tokens of chat, and multi-agent systems about 15x. Multi-agent beat single-agent by 90.2% on an internal research eval. On BrowseComp, token usage alone explained 80% of the variance. Anthropic says directly that "most coding tasks involve fewer truly parallelizable tasks than research." Its 2026 guidance has moved further toward restraint. Delegate only for "genuinely independent, sizeable tracks of work." Don't delegate work finishable "in a handful of tool calls." On Claude Opus 5, don't "use subagents to verify or double-check your own work." A brief needs an objective, an output format, tool and source guidance, and clear task boundaries.

### Cited Findings
**"How we built our multi-agent research system" (Anthropic Engineering, 13 June 2025)** — [source](https://www.anthropic.com/engineering/multi-agent-research-system)
- Multi-agent (Opus 4 lead, Sonnet 4 subagents) "outperformed single-agent Claude Opus 4 by 90.2% on our internal research eval."
- Token cost: "agents typically use about 4× more tokens than chat interactions," and multi-agent systems use about 15x the tokens of chats.
- BrowseComp: "three factors explained 95% of the performance variance," and "token usage by itself explains 80% of the variance." The other two factors are the number of tool calls and the model choice.
- Parallelism "cut research time by up to 90% for complex queries."
- Good fit: "valuable tasks that involve heavy parallelization," information that exceeds one context window, and many complex tools. Poor fit: domains that need shared context or have many inter-agent dependencies. "most coding tasks involve fewer truly parallelizable tasks than research." Agents are also not yet good at real-time coordination and delegation.
- Brief contents: each subagent needs "an objective, an output format, guidance on the tools and sources to use," and clear task boundaries. Vague instructions caused misread tasks and duplicated searches.
- Scale effort to the query. Simple fact-finding gets "1 agent with 3-10 tool calls." Direct comparisons get about 2-4 subagents with 10-15 calls each. Complex research gets "more than 10 subagents with clearly divided responsibilities."
- Observed failures: "spawning 50 subagents for simple queries"; "scouring the web endlessly for nonexistent sources"; subagents distracting each other with excessive updates; and duplicated work (one subagent researched 2021 chip shortages while two others repeated 2025 supply-chain searches).
- Evaluation: a single LLM-judge call with one prompt, scoring 0.0-1.0 plus pass/fail, was "the most consistent and aligned with human judgements." They used end-state evaluation ("whether it achieved the correct final state") rather than checking the path. They started with about 20 queries. Human testing caught issues that automation missed.

**"Building effective agents" (Anthropic Engineering, 19 December 2024)** — [source](https://www.anthropic.com/engineering/building-effective-agents)
- "we recommend finding the simplest solution possible, and only increasing complexity when needed." "Agentic systems often trade latency and cost for better task performance."
- Orchestrator-workers fits tasks whose subtasks can't be predicted in advance, for example "Coding products that make complex changes to multiple files each time."
- Evaluator-optimizer is particularly effective when "we have clear evaluation criteria."
- Agents must "gain "ground truth" from the environment at each step." "include stopping conditions (such as a maximum number of iterations) to maintain control."
- Principles: "Maintain simplicity in your agent's design"; "Prioritize transparency by explicitly showing the agent's planning steps"; "Carefully craft your agent-computer interface (ACI)."

**"Effective harnesses for long-running agents" (Anthropic Engineering, 26 November 2025)** — [source](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- Observed failure modes: the agent "tended to try to do too much at once"; later sessions saw progress and "declare the job done"; features were marked complete without end-to-end testing.
- Remedies: a JSON feature list whose only editable field is "passes" (JSON because the model is less likely to overwrite it than Markdown); a `claude-progress.txt` log; git commits with descriptive messages; one feature per session; and browser-automation end-to-end testing, which "dramatically improved performance."
- On multi-agent designs, the article says it is "still unclear" whether one general-purpose agent performs best. Specialised testing or QA agents are left as future work.

**Claude prompting best practices (platform.claude.com, undated, read 2026-12-20)** — [source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- "Claude Opus 4.6 has a strong tendency to use subagents and might spawn them in situations where a simpler, direct approach would suffice. For example, the model might spawn subagents for code exploration when a direct grep call is faster and sufficient. Claude Opus 5 also delegates to subagents more readily than prior models."
- Sample damping prompt: "Use subagents when tasks can run in parallel, require isolated context, or involve independent workstreams that don't need to share state. For simple tasks, sequential operations, single-file edits, or tasks where you need to maintain context across steps, work directly rather than delegating."
- Self-check: "Append an instruction such as 'Before you finish, verify your answer against [test criteria].' … On Claude Opus 5, remove such instructions. That model verifies its work well without them, and they can cause over-verification."

**Prompting Claude Opus 5 (platform.claude.com, undated, read 2026-12-20)** — [source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5)
- "Delegation is worthwhile for genuinely independent, sizeable tracks of work, but it multiplies cost and time when applied to small tasks." Give explicit scenarios or "set deterministic caps."
- Sample prompt: "Delegate to a subagent only for large tasks that are genuinely independent and parallelizable, such as a wide multi-file investigation. Do not delegate work you can finish yourself in a handful of tool calls, and do not use subagents to verify or double-check your own work. If one subagent can complete the task, use one rather than several, and keep spawn counts low."
- Caps: `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`, `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`, and the Agent SDK's `max_budget_usd`.
- "Claude Opus 5 verifies its own work without being told to. If your prompt contains explicit verification instructions ('include a final verification step for any non-trivial task,' 'use a subagent to verify'), remove them: instructions like these cause over-verification on Claude Opus 5, and removing them reduces wasted tokens with no loss in quality. The same applies to legacy harness scaffolding that adds separate verification steps."
- "Multiagent coordination: Claude Opus 5 coordinates teams of subagents well, with effective writer-verifier patterns and few cases of agents overwriting each other's work."
- Scope: "Claude Opus 5 can also expand the scope of a task." The sample prompt includes: "check in only when different readings of the request would lead to materially different work."

**Prompting Claude Fable 5.2 (platform.claude.com, undated, read 2026-12-20)** — [source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- "In Anthropic's testing on short tasks with a minimal subagent tool, it rarely started a subagent. In an agentic coding product whose prompts invite delegation, it delegated readily." At `xhigh`/`max` it "use[d] subagents in an agentic coding product to review its own work."
- "Standing instructions to delegate: Lines that tell the model to delegate can sit in system prompts, skills, and agent files. Read those files before you migrate and remove the lines you no longer need if the model delegates too much in testing."
- A tool description that states delegation cost "roughly halved the number of subagents compared to a shorter version" at `high` effort. The guide says such a description should "state what a subagent adds to the cost of a session, say when delegation is worth it and when it isn't, and tell the model how to brief a subagent that it starts."
- "Early testers had good results with Claude Fable 5.2 as the planner and orchestrator for other models."

**Claude Code best practices (code.claude.com, undated, read 2026-12-20)** — [source](https://code.claude.com/docs/en/best-practices)
- "Handing the same task to a subagent doesn't make the answer any better. A fresh reviewer does help, because it hasn't seen your reasoning, which is a different thing from delegating."
- "by default it's the same model (or a smaller one) on the same task. You get parallelism or a fresh pair of eyes out of it, but not a smarter answer." A fresh subagent "can end up *slower* than doing the task where you are."
- Subagents pay off for independent parallel work, for keeping long output out of the main context, for "Getting a reviewer that hasn't seen how the code was written," and for a reader with fewer tools ("a reviewer that can read but not edit").
- "Tell Claude to keep going, loop until done, don't be lazy" appears in the "What you can stop doing" table. Such lines "are more likely to cause over-work than fix a stall."
- On emphasis: "Add IMPORTANT or ALL CAPS" is listed as old advice. "piling on emphasis mostly makes Claude over-apply the rule."

### Inferences
- Anthropic's vendor guidance now has a tension that the workflow has to resolve. The Opus 5 guide says not to "use subagents to verify or double-check your own work" and to remove "use a subagent to verify" scaffolding. The Claude Code best-practices page says a fresh reviewer "does help, because it hasn't seen your reasoning." Read together (inference), the guidance discourages the author re-checking its own work through a subagent. It still supports a reviewer that is independent and non-author, with a different brief such as review against the spec. A mandatory non-author review only when workers were used is consistent with both. A mandatory reviewer on every small single-agent task would not be.
- Inference: the 90.2% and 15x figures come from breadth-first research. A workflow should not cite them as evidence for coding. Anthropic's own coding statement points the other way.
- Inference: the Fable 5.2 finding that standing delegation instructions in skills raise delegation applies directly to a skill that names a "Subagents" mode. Wording that invites delegation by default will raise spawn counts.

### Gaps
- I found no Anthropic-published token multiple for coding-specific multi-agent runs, or for agent teams against subagents. The docs only say teams use "significantly more tokens" and that costs "scale linearly". The figures on the linked costs page were not fetched.
- I did not read the full "Cap subagent depth, concurrency, and spend" Agent SDK page.

## 2. Harness documentation: Claude Code subagents and agent teams, OpenAI Codex subagents, Google Antigravity

### Takeaway
All three vendors now ship both lightweight subagents and a heavier team or swarm mode. All three warn about token cost and about parallel writers colliding, and all three steer users toward read-heavy or independent work for parallelism. Claude Code agent teams are still experimental and interactive-only. Teammates can't spawn teams, and each session has one team. Teams are recommended at 3-5 teammates and 5-6 tasks each, and the docs suggest starting with research or review rather than parallel implementation. Codex spawns subagents only on request or when instructions call for it. Antigravity's pattern guide recommends a single thread for small, bounded tasks and two or three swarm helpers.

### Cited Findings
**Claude Code agent teams (code.claude.com, undated, read 2026-12-20)** — [source](https://code.claude.com/docs/en/agent-teams)
- "Agent teams are experimental and disabled by default. Enable them by setting `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`." "Spawning teammates also requires an interactive session. In non-interactive mode with the `-p` flag, including Agent SDK sessions, Claude doesn't spawn teammates."
- "Before you set up a team, check whether a lighter option does the job."
- Best uses: research and review, new modules or features, debugging with competing hypotheses, and cross-layer coordination. "Agent teams add coordination overhead and use significantly more tokens than a single session. They work best when teammates can operate independently. For sequential tasks, same-file edits, or work with many dependencies, a single session or subagents are more effective."
- Comparison table. Subagents: "Lower [token cost]: results summarized back to main context"; best for "Focused tasks where only the result matters". Teams: "Higher: each teammate is a separate Claude instance"; best for "Complex work requiring discussion and collaboration."
- Size: "Start with 3-5 teammates for most workflows." "If you have 15 independent tasks, 3 teammates is a good starting point." "Three focused teammates often outperform five scattered ones." "Having 5-6 tasks per teammate keeps everyone productive."
- Task size: "Too small: coordination overhead exceeds the benefit. Too large: teammates work too long without check-ins … Just right: self-contained units that produce a clear deliverable."
- Briefs: teammates "don't inherit the lead's conversation history … Include task-specific details in the spawn prompt."
- "Sometimes the lead starts implementing tasks itself instead of waiting for teammates." "The lead can stop early too, deciding the team is finished before all tasks are actually complete."
- "Start with research and review … These tasks show the value of parallel exploration without the coordination challenges that come with parallel implementation." "Two teammates editing the same file leads to overwrites. Break the work so each teammate owns a different set of files." "Letting a team run unattended for too long increases the risk of wasted effort."
- Quality gates: hooks `TeammateIdle`, `TaskCreated` and `TaskCompleted` can block with exit code 2.
- Limitations: in-process teammates stay stopped after the session is exited and resumed; "Task status can lag"; "One team per session"; "No nested teams"; the lead is fixed; no per-teammate permission mode at spawn.
- Teams can form unasked. While agent teams are enabled, "a subagent that Claude names launches as a teammate, so teams can form even when you didn't ask for one."
- Plan approval: if the teammate's permission mode hasn't changed, "Claude Code approves the plan as soon as the request arrives, without the lead reviewing it."
- Adversarial example: "Spawn 5 agent teammates to investigate different hypotheses. Have them talk to each other to try to disprove each other's theories." "Sequential investigation suffers from anchoring." On parallel review: "A single reviewer tends to gravitate toward one type of issue at a time."

**Claude Code subagents (code.claude.com, undated, read 2026-12-20)** — [source](https://code.claude.com/docs/en/sub-agents)
- Use the main conversation when "The task needs frequent back-and-forth," when "Multiple phases share significant context, such as planning, implementation, and testing," for "a quick, targeted change," and when "Latency matters." Use subagents when output is verbose, tool restrictions are wanted, or "The work is self-contained and can return a summary."
- A subagent "doesn't see your conversation history, the skills you've already invoked, or the files Claude has already read."
- Nesting is allowed "up to three layers below the main conversation" (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`; set it to 1 to disable). "By default, at least 20 subagents can run at once in a session." Subagents spawned from the main conversation run in the background by default.
- Each invocation is new. "To continue an existing subagent's work, ask Claude to resume it. Resumed subagents retain their full conversation history."

**OpenAI Codex subagents (learn.chatgpt.com, redirected from developers.openai.com/codex/subagents; undated, read 2026-12-20)** — [source](https://learn.chatgpt.com/docs/agent-configuration/subagents.md)
- "Current Codex releases enable subagent workflows by default." "Current local Codex releases spawn agents after a direct request or applicable project or skill instruction." On the web, users must ask explicitly at most intelligence levels. With Ultra, "ChatGPT can delegate proactively."
- Built-in roles: `default`, `worker` (implementation and fixes), and `explorer` (read-heavy exploration). Custom agents are TOML files in `~/.codex/agents/` or `.codex/agents/` with required `name`, `description` and `developer_instructions`.
- Concurrency cap: `agents.max_concurrent_threads_per_session` (legacy alias `agents.max_threads`). The default is chosen by Codex if unset.
- Recommended use: "use parallel agents for read-heavy tasks." Write-heavy parallel work needs more care because simultaneous edits conflict. "Because each subagent does its own model and tool work, subagent workflows consume more tokens."
- "Subagents inherit your current sandbox policy." "Custom agent instructions can ask an agent to avoid edits, but they don't create a separate read-only sandbox." In non-interactive runs, an action that needs new approval fails and the error returns to the parent.
- An older Codex "multi-agent" page, seen only as a search snippet, called the feature experimental (enabled through `/experimental`) and showed `max_threads = 6` and `max_depth = 1` in an `[agents]` table. — [snippet source](https://developers.openai.com/codex/multi-agent). The snippet conflicts with the current page on whether the feature is on by default. The current page is more recent.

**Google Antigravity (antigravity.google docs, undated, read 2026-12-20)** — [choosing a pattern](https://antigravity.google/docs/learn/choosing-an-agent-pattern.md); [docs index](https://antigravity.google/docs/llms.txt)
- Patterns, as summarised by the fetch tool:
  - Single thread for "small, bounded tasks". Raise reasoning with `/effort` before adding agents.
  - Orchestrator: a stronger planner plus a faster executor in one chat, for steady multi-file work.
  - `/boost`: specialists build, challenge and re-check a fix, for one deep problem.
  - `/swarm`: a coordinator plus helpers on a shared board with `@mentions`, for pieces that must fit together.
  - `/run-workflow`: a generated Python script that runs agents in parallel or in stages.
  - `/teamwork`: for multi-day projects, with "an upfront scoping interview and milestone review gates."
  - Subagents: "a single focused side task that runs in the background and reports back."
- Cautions: don't aim `/swarm` at same-file edits; skip `/boost` "for everyday writing or quick edits that have no test to run"; settle vague requests first with `/grill-me` and `/plan`; to save quota, keep `/swarm` to "two or three helpers."
- Verification: "`/swarm` usually adds a `@verifier` to check the work"; "Give `/boost` and `@verifier` a concrete check, such as a test or checklist"; workflows return "a one-line pass/fail" per item.
- The docs index also lists Custom subagents ("concurrent background subagents with isolated context and workspaces"), Swarm, Teamwork, Dynamic Workflows, and artifacts (implementation plan, walkthrough, screenshots, artifact review). — [index](https://antigravity.google/docs/llms.txt)
- The docs overview says the older "Agent Manager" grew into a standalone desktop "Antigravity App" and "Antigravity Web". This comes from a search-result summary of the overview page and was not fetched directly. — [overview](https://antigravity.google/docs/overview)

### Inferences
- Inference: the vendors' current offerings map onto the workflow's three modes as follows: Single Agent ≈ Antigravity single thread or Claude Code main session; Subagents ≈ Claude Code subagents, Codex subagents, Antigravity subagents and `/run-workflow`; Agent Team ≈ Claude Code agent teams, Antigravity `/swarm` and `/teamwork`. All three vendors present the team mode as the heaviest option and for independent or collaborative work, not as a default.
- Inference: the Claude Code plan-approval auto-approve and the unasked team formation mean an orchestration skill can't assume that the lead's approval gates actually ran in Agent Team mode.

### Gaps
- I didn't fetch the Antigravity subagents, swarm or teamwork pages, so I have no limits (counts, nesting, concurrency) for them.
- I found no Codex equivalent of a persistent message-passing "team" mode in the current docs page I read.

## 3. Cognition and comparable write-ups on context sharing, and how positions changed through 2026

### Takeaway
Cognition's June 2025 stance was "Don't build multi-agents": share full traces, because parallel writers make conflicting implicit decisions. By April 2026 that had softened to "single writer, multiple contributors." Writes stay single-threaded, while review, consulting and manager/child delegation work. The code reviewer should not share the coder's context. Cognition still calls unstructured swarms "mostly a distraction."

### Cited Findings
**"Don't Build Multi-Agents" (Walden Yan, Cognition, 12 June 2025)** — [source](https://cognition.com/blog/dont-build-multi-agents)
- Principles: "Share context, and share full agent traces, not just individual messages," and "Actions carry implicit decisions, and conflicting decisions carry bad results."
- Flappy Bird example: subagent 1 "actually mistook your subtask and started building a background that looks like Super Mario Bros."
- On Claude Code at the time: "it never does work in parallel with the subtask agent," and the subtask agent is "usually only tasked with answering a question, not writing any code."
- "The simplest way to follow the principles is to just use a single-threaded linear agent."

**"Multi-Agents: What's Actually Working" (Walden Yan, Cognition, 22 April 2026)** — [source](https://cognition.com/blog/multi-agents-working)
- The original observations "still hold today for parallel-writer swarms." Unstructured swarms are "mostly a distraction."
- What changed: models became more "agentic," and enterprise Devin usage grew "~8x" over 6 months. That growth increased the pressure on management, planning, review and cost.
- Working patterns: single writer with multiple contributors; a generator-verifier review loop (Devin and Devin Review iterate before a human sees the PR); a "smart friend" consult, which worked with frontier models and failed with the weaker SWE-1.5 as primary; and manager/child delegation in a "map-reduce-and-manage" shape.
- Context rules: a consult should share "a fork of the full context" (an "80/20 solution"). Code review works "best when the coding and review agents do not share any context beforehand." A communication bridge filters review findings against the user's instructions and decisions.
- Numbers: Devin Review "catches an average of 2 bugs per PR"; "roughly 58% are severe." These are measured on Devin-written PRs. No false-positive rate is given.
- Failure modes: the review loop "will loop through multiple code-review cycles, finding new bugs each time," which is "not always great since it can take a while." Managers trained on small-scope delegation become "overly prescriptive." Agents assume shared state with children. Cross-agent communication "doesn't happen by default." Poor filtering leads to out-of-scope work.

**Comparable write-ups**
- LangChain's "How and when to build multi-agent systems" frames the Cognition-versus-Anthropic disagreement as coding against research tasks. This was seen as a search result only and not fetched. — [LangChain blog](https://blog.langchain.com/how-and-when-to-build-multi-agent-systems)
- ZenML's LLMOps database summarises a production code generation and review system in which "the coding and review agents intentionally do not share context beforehand." Seen as a search snippet only. — [ZenML](https://www.zenml.io/llmops-database/multi-agent-systems-in-production-code-generation-and-review-at-scale)

### Inferences
- Inference: the 2026 consensus across Cognition, Anthropic's Claude Code docs and Codex (read-heavy parallelism) is a single writer, or disjoint file ownership, plus independent reviewers and explorers. That supports the workflow's "Subagents" mode with bounded assignments. It supports treating "Agent Team" with many concurrent writers on shared files as high risk.
- Inference: Cognition's review loop "finding new bugs each time" is the documented form of the never-ending review loop (question 7). Its "communication bridge" that filters findings against user decisions matches a coordinator that judges reviewer findings rather than applying all of them.

### Gaps
- I did not fetch the Sourcegraph (Amp) or Cursor engineering blogs, so I have no verified 2026 positions from them. I found no verified statement on parallel agents from Cursor.

## 4. Evidence for an independent reviewer over self-review (studies, vendor data, false positives, verifying findings)

### Takeaway
The evidence favours an independent reviewer with fresh context, paired with a separate step that verifies each finding. Intrinsic self-correction without external feedback is unreliable (Huang et al., ICLR 2024). LLM judges favour their own outputs, though a 2026 critique disputes how large the effect is. MAST traces show verifiers that "perform only superficial checks". Adding a high-level verification step gave +15.6%. Vendors (Anthropic's code-review plugin, BMAD and superpowers) all add a validation or triage pass on findings, because reviewers produce false positives and "will always find *something*". Hard industry false-positive rates for LLM review comments are scarce.

### Cited Findings
- Huang et al., "Large Language Models Cannot Self-Correct Reasoning Yet" (ICLR 2024; arXiv 2310.01798, 2023). Without external feedback, models rarely fixed their reasoning, and accuracy often fell after self-correction. The authors point to external feedback such as code execution. This comes from a search summary; the paper was not fetched. — [arXiv](https://arxiv.org/abs/2310.01798)
- Panickssery, Bowman and Feng, "LLM Evaluators Recognize and Favor Their Own Generations" (NeurIPS 2024; arXiv 2404.13076). Evaluators rate their own outputs higher than humans judge them, with a linear link between self-recognition and the bias. Search summary only. — [arXiv](https://arxiv.org/abs/2404.13076v1)
- "Do LLM Evaluators Prefer Themselves" (arXiv 2504.03846, 2025): harmful self-preference persists when the model erred as generator, and longer reasoning before a verdict reduces it. Contested by "Are LLM Evaluators Really Narcissists?" (arXiv 2601.22548, 2026), which attributes much of the measured effect to judge uncertainty. Search summaries only. — [2504.03846](https://arxiv.org/html/2504.03846v3); [2601.22548](https://arxiv.org/pdf/2601.22548v3)
- MAST, "Why Do Multi-Agent LLM Systems Fail?" (Cemri et al., arXiv 2503.13657; v1 17 March 2025, v3 26 October 2025):
  - "many existing verifiers perform only superficial checks, despite being prompted to perform thorough verification."
  - "sole reliance on final-stage, low-level checks is inadequate."
  - A ChatDev chess program "passes superficial checks (e.g., code compilation)" but still has runtime bugs.
  - "the presence of a verifier is not a silver bullet."
  - Adding "a high-level task objective verification step" improved task success by +15.6% (ChatDev, ProgramDev).
  - Source: [arXiv HTML v3](https://arxiv.org/html/2503.13657v3)
- Claude Code best practices: "A fresh reviewer does help, because it hasn't seen your reasoning." "A reviewer that's asked to find problems will always find *something*. If you fix every finding, you end up with extra abstraction layers and tests for cases that can't happen." Its recommended spec-review prompt ends "report gaps that affect correctness and skip style." `/code-review` "reviews the diff in a fresh subagent that hasn't seen your conversation." — [source](https://code.claude.com/docs/en/best-practices)
- Prompting Claude Opus 5: "it finds real bugs at a high rate per pass, and its additional findings are mostly real issues rather than false positives … If your review prompt says 'only report high-severity issues' or 'be conservative,' the model might follow that instruction literally and report less; ask it to report everything and filter in a separate pass instead." — [source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5)
- Anthropic's `code-review` plugin (anthropics/claude-plugins-official; file last changed 26 October 2026):
  - It runs 4 parallel reviewers: 2 Sonnet agents for CLAUDE.md compliance and 2 Opus agents for bugs.
  - Step 5: "For each issue found in the previous step by agents 3 and 4, launch parallel subagents to validate the issue." Step 6: "Filter out any issues that were not validated."
  - "If you are not certain an issue is real, do not flag it. False positives erode trust and waste reviewer time."
  - The false-positive list includes "Pre-existing issues," "Pedantic nitpicks that a senior engineer would not flag," and "Issues that a linter will catch."
  - It skips closed, draft and "trivial change that is obviously correct" PRs, but says "Still review Claude generated PR's."
  - Source: [code-review.md](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/code-review/commands/code-review.md)
- Anthropic's `feature-dev` code-reviewer agent (last changed 20 November 2025) scores each issue from 0 to 100: "Only report issues with confidence ≥ 80." — [code-reviewer.md](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/feature-dev/agents/code-reviewer.md)
- Cognition, 22 April 2026: Devin Review averages 2 bugs per PR, with about 58% severe. The reviewer works best with no shared context. — [source](https://cognition.com/blog/multi-agents-working)
- Industry study, "Automated Code Review In Practice" (arXiv 2412.18531): 73.8% of automated review comments were marked resolved. Average PR closure time rose from 5h52m to 8h20m. The authors report faulty reviews, unnecessary corrections and irrelevant comments. Search summary only. "Resolved" does not mean "correct". — [arXiv](https://arxiv.org/html/2412.18531v2)
- Tencent, arXiv 2601.18844 (2026): an LLM-hybrid triage removed 94-98% of static-analysis false positives on 433 alarms (328 FP, 105 TP). Manual inspection costs 10-20 minutes per alarm. This is about static-analysis alarms, not LLM review comments. Search summary only. — [arXiv](https://arxiv.org/html/2601.18844v1)
- WirelessCar field study (arXiv 2505.16339, 2025): developers valued faster understanding and better thoroughness, and noted trust and false positives as problems. Search summary only. — [arXiv](https://arxiv.org/html/2505.16339v1)

### Inferences
- Inference: the evidence supports independence (fresh context, non-author) and a second filter that verifies each finding against the code. It does not support self-review as a substitute. A requirements verdict and a soundness verdict kept apart echo Anthropic's "review against your spec" prompt and superpowers' two-verdict task reviewer (see section 5).
- Inference: telling the reviewer to report only high-severity issues can cost recall on Opus 5. Anthropic's newest advice is to report everything and filter in a separate pass. Its older plugin instead filters at the reviewer ("only HIGH SIGNAL") and validates afterwards. These two approaches differ.

### Gaps
- I found no controlled study that compares an independent LLM reviewer with self-review on the same code changes, and no reliable industry false-positive rate for LLM review comments. The Tencent figure is for static-analysis alarms.

## 5. Open workflow skills and frameworks: verification before completion, test-first work, review loops, reports

### Takeaway
Rules common to all of them: track work in a todo list or ledger, verify before claiming done, review after implementation, and write a closing summary. Distinctive rules:
- superpowers has an "Iron Law" of fresh evidence, distrusts worker reports, and gives every task a review with two verdicts (spec and quality). It caps the fix loop at 5 rounds with a ruling breaker, and bans workers from spawning their own reviewers.
- Anthropic's plugins validate each finding with a separate agent and use a confidence threshold of 80 or more. Their mandatory clarifying-question phase says "DO NOT SKIP."
- BMAD triages every finding with a recorded verdict. Its adversarial lens says "Find at least ten issues." That is the opposite of Anthropic's "skip style" advice.
- Spec Kit uses read-only consistency analysis, checklist gates, phase-ordered TDD, and "Report progress after each completed task."

### Cited Findings
**obra/superpowers (about 341k GitHub stars; last commit 12 December 2026)** — [repo](https://github.com/obra/superpowers)
- verification-before-completion: "NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE." Gate: "1. IDENTIFY: What command proves this claim? 2. RUN: Execute the FULL command (fresh, complete) 3. READ: Full output, check exit code, count failures 4. VERIFY: Does output confirm the claim? 5. ONLY THEN: Make the claim." "Skip any step = lying, not verifying." — [SKILL.md](https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md)
  - Failures table, claim → evidence needed → what is not enough: "Agent completed | VCS diff shows changes | Agent reports 'success'"; "Requirements met | Line-by-line checklist | Tests passing"; "Bug fixed | Test original symptom: passes | Code changed, assumed fixed".
  - Red flags include "Using 'should', 'probably', 'seems to'" and "Trusting agent success reports." Required pattern: "Agent reports success → Check VCS diff → Verify changes → Report actual state."
- subagent-driven-development — [SKILL.md](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md)
  - "Fresh subagent per task + task review (spec + quality) + broad final review." "never accept a report missing either verdict — spec compliance AND task quality are both required. Implementer self-review never replaces the task review; both are needed."
  - "Never dispatch multiple implementation subagents in parallel (conflicts)."
  - Briefs: "A dispatch prompt describes one task, not the session's history … a real session's dispatch hit 42k chars of which 99% was pasted history." The dispatch carries "one line on where this task fits", "the brief path", interfaces from earlier tasks, "your resolution of any ambiguity", and "the report-file path and report contract." "Never make a subagent read the whole plan file."
  - The implementer "never dispatches subagents — not helpers, and never a reviewer … every reviewer a worker spawned duplicated the task review the controller dispatched anyway."
  - Worker statuses are DONE, DONE_WITH_CONCERNS, NEEDS_CONTEXT and BLOCKED. "Never ignore an escalation or force the same model to retry without changes." — [handling-reports.md](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/references/handling-reports.md)
  - Do not pre-judge reviewers: "If the prompt you are writing contains 'do not flag,' … 'the plan chose' — stop: you are pre-judging."
  - Compaction failure: "controllers that lost their place have re-dispatched entire completed task sequences — the single most expensive failure observed. Track progress in a ledger file."
  - Model choice: "Turn count beats token price … the cheapest models routinely take 2-3× the turns on multi-step work."
  - Narration: "between tool calls, narrate at most one short line." "Do not pause to check in with your human partner between tasks … 'Should I continue?' prompts and progress summaries waste their time." Stop only for irreversible or destructive actions, security-sensitive actions, external side effects such as a merge, push or publish, and a plan "so broken that every path forward is a guess."
  - Waiting on workers: wait "in bounded stretches (five to ten minutes …), and between stretches post one line of status and reconcile your live children."
- Fix loop: "Five rounds maximum per task." Rounds 1-3 resume the original implementer. Rounds 4-5 use "a fresh implementer on a more capable model." Each round is "one fix dispatch plus one scoped re-review." Out-of-scope observations go to the ledger and "never extend the loop." At the cap, the controller adjudicates and records a ledger ruling: "Adjudicate only at the cap … a silent discard is forbidden." "Never fix findings yourself in the controller session — … controller fixes skip review." — [fix-loop.md](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/references/fix-loop.md)
- Task reviewer prompt: "Treat the implementer's report as unverified claims about the code." "Do not re-run the suite to confirm their report. Run a test only when reading the code raises a specific doubt." "You Do Not Dispatch Subagents." — [task-reviewer-prompt.md](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/task-reviewer-prompt.md)

**Anthropic plugins (anthropics/claude-plugins-official; the claude-code repo's README now points there)** — [plugins README](https://github.com/anthropics/claude-code/tree/main/plugins)
- feature-dev (file last changed 20 November 2025) has 7 phases: Discovery, Codebase Exploration ("Launch 2-3 code-explorer agents in parallel", each returning "5-10 key files"), Clarifying Questions ("CRITICAL: This is one of the most important phases. DO NOT SKIP"), Architecture Design (2-3 code-architect agents: minimal changes, clean architecture, pragmatic balance), Implementation ("DO NOT START WITHOUT USER APPROVAL"), Quality Review (3 code-reviewer agents: simplicity/DRY, bugs/correctness, conventions; "Present findings to user and ask what they want to do"), and Summary ("What was built, Key decisions made, Files modified, Suggested next steps"). "If the user says 'whatever you think is best', provide your recommendation and get explicit confirmation." "Use TodoWrite: Track all progress throughout." — [feature-dev.md](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/feature-dev/commands/feature-dev.md)
- code-review: see section 4 (4 reviewers, a per-issue validation subagent, the false-positive list, and "Create a todo list before starting").

**BMAD-METHOD (bmad-code-org; last commit 13 December 2026)** — [repo](https://github.com/bmad-code-org/BMAD-METHOD)
- bmad-code-review: "Review code changes with several independent reviewers in parallel, then triage and present the findings." — [SKILL.md](https://github.com/bmad-code-org/BMAD-METHOD/blob/main/skills/method/bmad-code-review/SKILL.md)
- bmad-build step 4 (review): "All review subagents must run at the same model capability as the current session." The diff is passed as a file, and "the diff text is never pasted into their prompts." The plan, "the change's own account of itself", goes to the edge-case lens only, "read only after its own tracing."
  - Triage: "Disregard any severity a reviewing subagent assigned — they lack the context to grade." Each finding gets exactly one verdict (`high`/`medium`/`low`/`false`/`maybe-false`) after "Verify the finding's claim … Read beyond the changed lines." "Every finding gets one row in the `## Review Triage Log` … never drop, merge, or silently skip one."
  - Already-triaged findings are carried forward on loopback: "never patch or defer it again."
  - Without subagents, it halts and asks the human to run each lens "in a separate session (ideally a different LLM)."
  - Source: [step-04-review.md](https://github.com/bmad-code-org/BMAD-METHOD/blob/main/skills/method/bmad-build/step-04-review.md)
- Adversarial lens: "Find at least ten issues to fix or improve … If you have zero findings, re-check and keep thinking; do not stop with an empty list." — [lens-adversarial.md](https://github.com/bmad-code-org/BMAD-METHOD/blob/main/skills/core-tools/bmad-review/references/lens-adversarial.md)
- Review modes `quick`, `thorough`, `none` and `auto`, plus a `oneshot` route that skips review. — same step-04 file.

**GitHub Spec Kit (github/spec-kit; last commit 17 December 2026)** — [repo](https://github.com/github/spec-kit)
- Commands: constitution, specify, clarify, plan, tasks, analyze, checklist, implement, converge.
- implement: checklists are a "read-only gate". If any item is unchecked, "STOP and ask: 'Some checklists have unchecked items. Do you want to proceed with implementation anyway? (yes/no)'". Phases run in order, Setup → Tests → Core → Integration → Polish. "Follow TDD approach: Execute test tasks before their corresponding implementation tasks." "Validation checkpoints: Verify each phase completion before proceeding." "Report progress after each completed task." "Halt execution if any non-parallel task fails." "For parallel tasks [P], continue with successful tasks, report failed ones." Completed tasks are marked `[X]` in tasks.md. — [implement.md](https://github.com/github/spec-kit/blob/main/templates/commands/implement.md)
- analyze: "STRICTLY READ-ONLY: Do not modify any files." Constitution conflicts are "automatically CRITICAL." Severity runs CRITICAL/HIGH/…, with a 50-finding cap. — [analyze.md](https://github.com/github/spec-kit/blob/main/templates/commands/analyze.md)

### Inferences
- Inference, common to all four: a task list or ledger; a planning or specification step before code; review after implementation; and a final summary.
- Inference, distinctive:
  - superpowers: an evidence gate for every claim, distrust of worker reports, two verdicts per task, a hard round cap with recorded rulings, and a ban on reviewers spawning reviewers.
  - Anthropic plugins: a separate validation agent for each finding, a confidence threshold of 80 or more, and explicit user approval gates.
  - BMAD: verification at triage, which discards the reviewer's severity, with a mandatory log row for every finding, and an adversarial quota.
  - Spec Kit: a constitution as an absolute authority, checklist gates, TDD by phase order, and per-task progress reports.
- Inference: there is a direct conflict on review prompts. BMAD's "find at least ten issues" quota is what Anthropic's best-practices page warns against ("will always find *something*"). Superpowers sits in between: it doesn't pre-judge the reviewer, but it bounds the loop.
- Inference: the workflow under review already matches superpowers' two separate verdicts and its "report actual state". Superpowers' explicit five-round cap with recorded rulings and its "workers don't spawn reviewers" rule are concrete candidates to compare against.

### Gaps
- I didn't read superpowers' test-driven-development skill, BMAD's dev-story workflow, or the Spec Kit tasks template in full, so their exact test-first wording isn't quoted here beyond implement.md.

## 6. Progress reporting to the user during long agent work

### Takeaway
Vendor guidance is now model-specific and measured:
- Open with one line before the first tool call.
- Give brief updates "every few tool calls" or "only when you find something important or change direction."
- End with a recap that "stands on its own (what you found, what you did, and what's next)."
- Write the final report for a low-context reader, leading with the outcome.

Over-narration and silence are both documented failures. Superpowers, meant for unattended runs, goes further and treats between-task summaries and "Should I continue?" prompts as waste.

### Cited Findings
- Prompting Claude Fable 5.2 — [source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
  - "Sometimes Claude Fable 5.2 writes little user-facing text during long runs of tool calls … the model might make its first tool call without saying what it's about to do."
  - Harness reminder after several silent steps: "The user hasn't heard from you in a while: say in a few words what you're doing, then continue." In Anthropic's testing it "roughly halved the longest silent stretch without a noticeable increase in tokens or time."
  - System-prompt text: "Before you start, say in a line what you're about to do; brief updates while you work help the user follow along. Close with a short recap that stands on its own (what you found, what you did, and what's next), so a reader who only sees the last message has the full picture." With this text, the model wrote a message before its first tool call "in every run," and output tokens rose by about 20%.
  - Fallback sentence: "Every few tool calls, give the user a one-line update on where things stand." "Frequent updates matter most in interactive settings." The model is recommended "for work where nobody needs frequent updates."
  - Final reports: "Write for an intelligent but low-context reader. The person reading has not seen your tool calls … Put the key points in the first few sentences … Do not use a term or abbreviation that you made up during the work." Separately: "A closing PR summary from Claude Fable 5.2 often left out small changes, so review the reported diff and the summary."
  - Early stopping: the model "might end the turn by listing what's left to be done, offering to continue." A "Finishing work" prompt halved resumable unfinished sessions at `medium` and raised output tokens by about 30%. It "removed most endings that ask permission or offer to continue, but not endings that list what remains and then stop."
  - Approvals: a rule listing "sending messages to people outside this conversation" as needing approval made the model hold back "about half of its routine requests."
- Prompting Claude Opus 5: "Claude Opus 5 narrates readily during agentic work." Tune-down prompt: "Before your first tool call, say in one sentence what you're about to do. While working, give a brief update only when you find something important or change direction. When you finish, lead with the outcome: your first sentence should answer 'what happened' or 'what did you find'." "Positive examples of the communication style you want tend to be more effective than instructions about what not to do." — [source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5)
- General best practices: recent models give "fact-based progress reports rather than self-celebratory updates." Sample: "After completing a task that involves tool use, provide a quick summary of the work you've done." Long-horizon state: structured `tests.json`, freeform `progress.txt`, and git. — [source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Claude Code best practices: ask for "*evidence*: the command it ran and its output, or the screenshot. 'All tests pass' on its own tells you very little." `/goal` matters "for long background runs, where Claude sometimes ends a turn with a progress summary while items are still open." — [source](https://code.claude.com/docs/en/best-practices)
- Agent teams docs: "Check in on teammates' progress, redirect approaches that aren't working, and synthesize findings as they come in." The shared task list has pending/in-progress/completed states, and "Task status can lag." — [source](https://code.claude.com/docs/en/agent-teams)
- Spec Kit: "Report progress after each completed task." — [implement.md](https://github.com/github/spec-kit/blob/main/templates/commands/implement.md)
- superpowers: "narrate at most one short line" between tool calls. "'Should I continue?' prompts and progress summaries waste their time." While waiting on workers, post "one line of status" between bounded waits of five to ten minutes. — [SKILL.md](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md)
- Anthropic plugins: "Use TodoWrite: Track all progress throughout" (feature-dev) and "Create a todo list before starting" (code-review). — [feature-dev.md](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/feature-dev/commands/feature-dev.md)

### Inferences
- Inference: a "short progress line at key stages" fits vendor guidance. Anthropic's measured prompts favour three things: an opening line, event-driven updates (findings or direction changes), and a self-contained closing recap. Fixed per-stage templates appear in none of the sources. This matches the repository's own note that a ten-lines-per-task rule was skipped on every run.
- Inference: progress-line behaviour differs by model (Opus 5 over-narrates, Fable 5.1 and 5.2 under-narrate). A portable skill should therefore describe cadence and content, not volume, and should be re-measured per model.

### Gaps
- I found no user study, from a vendor or academia, measuring what update frequency users prefer. The evidence is vendor-internal testing, measured as silent-stretch length and token cost.

## 7. Documented failure modes of orchestration prompts

### Takeaway
Every failure mode named in the question is documented with primary evidence: over-delegation, duplicated work, unverified success claims, review loops that never end, and heavy process on trivial tasks. MAST quantifies the general classes: step repetition 15.7%, unaware of termination conditions 12.4%, no or incomplete verification 8.2%, incorrect verification 9.1%, premature termination 6.2%. Vendor documents add coding-specific forms: leads implementing instead of waiting, workers spawning duplicate reviewers, and controllers re-dispatching completed work after compaction.

### Cited Findings
- **MAST taxonomy** (arXiv 2503.13657 v3, 26 October 2025). 14 modes in 3 categories, built from 150 traces, with over 1,600 annotated traces across 7 frameworks and κ = 0.88. Shares of failures:
  - FM-1.1 Disobey task specification 11.8%; FM-1.2 Disobey role specification 1.5%; FM-1.3 Step repetition 15.7%; FM-1.4 Loss of conversation history 2.8%; FM-1.5 Unaware of termination conditions 12.4%.
  - FM-2.1 Conversation reset 2.2%; FM-2.2 Fail to ask for clarification 6.8%; FM-2.3 Task derailment 7.4%; FM-2.4 Information withholding 0.85%; FM-2.5 Ignored other agent's input 1.9%; FM-2.6 Reasoning-action mismatch 13.2%.
  - FM-3.1 Premature termination 6.2%; FM-3.2 No or incomplete verification 8.2%; FM-3.3 Incorrect verification 9.1%.
  - Category sums, computed by the fetch tool from the per-mode figures: system design about 44.2%, inter-agent misalignment about 32.4%, task verification about 23.5%.
  - Interventions: +9.4% from better role specification on ChatDev, though the paper attributes this +9.4% inconsistently between sections. +15.6% from a high-level objective-verification step.
  - "improvements in the base model capabilities will be insufficient to address the full MAST."
  - Sources: [abstract](https://arxiv.org/abs/2503.13657); [HTML v3](https://arxiv.org/html/2503.13657v3)
- **Over-delegation**: "spawning 50 subagents for simple queries" ([Anthropic, June 2025](https://www.anthropic.com/engineering/multi-agent-research-system)). Opus 4.6 "might spawn them in situations where a simpler, direct approach would suffice" ([best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)). Opus 5 delegation "multiplies cost and time when applied to small tasks" ([Opus 5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5)). Skills that invite delegation raise it ([Fable 5.2](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)). Managers become "overly prescriptive" ([Cognition, April 2026](https://cognition.com/blog/multi-agents-working)).
- **Duplicated work**:
  - Subagents repeating the same searches ([Anthropic, June 2025](https://www.anthropic.com/engineering/multi-agent-research-system)).
  - "every reviewer a worker spawned duplicated the task review the controller dispatched anyway" ([superpowers](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md)).
  - Re-dispatching "entire completed task sequences" after compaction, "the single most expensive failure observed" (same source).
  - Same-file overwrites ([agent teams](https://code.claude.com/docs/en/agent-teams)).
  - Implicit conflicting decisions ([Cognition, June 2025](https://cognition.com/blog/dont-build-multi-agents)).
- **Coordinator claiming unverified success**:
  - "Trusting agent success reports" ([superpowers verification](https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md)).
  - Marking features complete without end-to-end testing, and declaring the job done prematurely ([Anthropic, November 2025](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)).
  - "The lead can stop early too, deciding the team is finished before all tasks are actually complete", and teammates "fail to mark tasks as completed" ([agent teams](https://code.claude.com/docs/en/agent-teams)).
  - "Claude said it was done and it wasn't quite, usually because it had no way to check its own work" ([best practices](https://code.claude.com/docs/en/best-practices)).
  - Fable 5.2 PR summaries "often left out small changes" ([Fable 5.2](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)).
  - Superficial verifiers that only check compilation ([MAST](https://arxiv.org/html/2503.13657v3)).
- **Review loops that never end**:
  - The review loop "finding new bugs each time … can take a while" ([Cognition, April 2026](https://cognition.com/blog/multi-agents-working)).
  - "A reviewer that's asked to find problems will always find *something*. If you fix every finding, you end up with extra abstraction layers" ([best practices](https://code.claude.com/docs/en/best-practices)).
  - Mitigations: a cap of 5 rounds, scoped re-reviews, and out-of-scope findings sent to the ledger ([superpowers fix-loop](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/references/fix-loop.md)); "include stopping conditions (such as a maximum number of iterations)" ([Anthropic, December 2024](https://www.anthropic.com/engineering/building-effective-agents)); BMAD carries triaged findings forward and does not reopen them ([step-04](https://github.com/bmad-code-org/BMAD-METHOD/blob/main/skills/method/bmad-build/step-04-review.md)).
  - MAST's FM-1.3 step repetition (15.7%) and FM-1.5 unaware of termination conditions (12.4%) are the general form.
- **Heavy process on trivial tasks**:
  - Over-verification on Opus 5 from verification scaffolding ([Opus 5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5)).
  - "Too small: coordination overhead exceeds the benefit" ([agent teams](https://code.claude.com/docs/en/agent-teams)).
  - Use the main conversation for "a quick, targeted change" ([subagents](https://code.claude.com/docs/en/sub-agents)).
  - The code-review plugin skips a "trivial change that is obviously correct" ([code-review.md](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/code-review/commands/code-review.md)).
  - Antigravity: single thread for small, bounded tasks; skip `/boost` for quick edits ([Antigravity](https://antigravity.google/docs/learn/choosing-an-agent-pattern.md)).
  - "If any other advice on this page ever starts to feel like busywork, that's probably a sign it belongs in this table too" ([best practices](https://code.claude.com/docs/en/best-practices)).
  - Approval rules held back about half of routine actions, and cautions build up in multi-agent setups ([Fable 5.2](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)).
- **Other documented failures relevant to orchestration prompts**:
  - The lead implements instead of waiting ([agent teams](https://code.claude.com/docs/en/agent-teams)).
  - Dispatch prompts bloated with pasted history (42k characters, 99% history) ([superpowers](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md)).
  - Controllers pre-judging reviewers with "do not flag" (same source).
  - The coordinator fixing findings itself and skipping review ([fix-loop](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/references/fix-loop.md)).
  - Emphasis in caps causing over-application ([best practices](https://code.claude.com/docs/en/best-practices)).
  - Weaker models not knowing "when to escalate" ([Cognition, April 2026](https://cognition.com/blog/multi-agents-working)).

### Inferences
- Inference: the workflow's existing safeguards address the classes with the most evidence behind them. Separate requirements and soundness verdicts address FM-1.1, disobeying the task specification (11.8%). A report that gives actual check results addresses FM-3.1 to FM-3.3, about 23.5% combined. The documented gaps that remain are an explicit cap on review rounds with recorded rulings for what stays open, a rule that workers don't spawn their own reviewers, and a damping rule so that small tasks run as Single Agent without forced delegation or extra verification passes.
- Inference: the newest Anthropic guidance (Opus 5: remove verification scaffolding; Fable 5.2: remove standing delegation lines) suggests auditing the skill's own text for lines that force a subagent or a verification step on small tasks. A non-author review that is conditional on workers having been used fits this guidance better than a mandatory review on every task.

### Gaps
- MAST's frequencies come from 2024-2025 frameworks and models (GPT-4, Claude 3, Qwen2.5, CodeLlama), not from 2026 coding harnesses. I found no comparable 2026 failure-frequency study on Claude Code, Codex or Antigravity orchestration.
- I found no quantified data on how often coordinators falsely claim success in production coding harnesses.
