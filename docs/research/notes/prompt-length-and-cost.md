# Prompt length, structure and wording: effect on instruction-following and cost (state as of December 2026)

Scope note: notes compiled 2026-12-20. Current models named in vendor docs at this date: Anthropic Claude Fable 5.2 / Mythos 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5; OpenAI GPT-6.3 Astra (latest-model page), GPT-5.6 Sol (prompt guide), gpt-5.3-codex (Codex guide). Most published research on instruction density and long context (2023–early 2026) tested older models (Claude 3.x/4.x, GPT-4.1/4o, o3, Gemini 2.5, Sonnet 4.5, GPT-5.1/5.2). Each finding below carries its date and model generation. Token counts for the 3,150-word skill are estimates (English prose runs at roughly 1.3–1.4 tokens per word, so about 4,000–4,500 tokens); this ratio is a rule of thumb, not from a cited source.

## 1. Evidence on instruction-following as instruction count or prompt length grows

### Takeaway
Instruction-following holds near-perfect up to roughly 100 simultaneous simple instructions for 2025 frontier models and then falls (to 43–69% at 500), with errors mostly being omissions; separately, every tested model gets less reliable as input grows, and focused (short) prompts beat full ones by a wide margin. No equivalent published benchmark covers the December 2026 model generation, so the curves are a lower bound on degradation, not a measurement of current models.

### Cited Findings
- **IFScale ("How Many Instructions Can LLMs Follow at Once?")**, Jaroslawicz, Whiting, Shah, Maamari (Distyl), arXiv 2507.11538, submitted 15 July 2025. Benchmark of up to 500 keyword-inclusion instructions in a business-report task; 20 models from 7 providers. Abstract: "even the best frontier models only achieve 68% accuracy at the max density of 500 instructions." — [arXiv abstract](https://arxiv.org/abs/2507.11538)
- IFScale accuracy (%) at 10 / 50 / 100 / 250 / 500 instructions — [paper HTML](https://arxiv.org/html/2507.11538v1):
  - gemini-2.5-pro-preview 100 / 99.6 / 98.4 / 84.8 / 68.9
  - o3 (high) 100 / 99.6 / 98.2 / 97.8 / 62.8
  - grok-3-beta 100 / 100 / 98.8 / 86.2 / 61.9
  - claude-3.7-sonnet 100 / 99.6 / 94.8 / 72.9 / 52.7
  - claude-opus-4 (reasoning) 92.0 / 99.6 / 81.8 / 81.5 / 52.1
  - gpt-4.1 98.0 / 98.8 / 95.4 / 74.0 / 48.9
  - claude-opus-4 100 / 100 / 94.6 / 67.9 / 44.6
  - claude-sonnet-4 100 / 98.0 / 94.4 / 77.2 / 42.9
  - gpt-4o 94.0 / 82.8 / 49.0 / 22.2 / 15.4
  - claude-3.5-haiku 98.0 / 78.0 / 43.4 / 16.6 / 8.5
- IFScale degradation shapes: threshold decay (stable then steep drop; reasoning models gemini-2.5-pro, o3), linear decay (gpt-4.1, claude-3.7-sonnet), exponential decay (claude-3.5-haiku, llama-4-scout, gpt-4o; floor of roughly 7–15%). — [paper HTML](https://arxiv.org/html/2507.11538v1)
- IFScale error type: "Models overwhelmingly err toward omission errors as instruction density increases" (llama-4-scout omission:modification ratio 34.88 at 500). — [paper HTML](https://arxiv.org/html/2507.11538v1)
- IFScale primacy effect: bias toward earlier instructions is near zero at low density, "peak around 150-200 instructions," then fades toward ratios of 1.0–1.5 at extreme densities (the authors read this as a shift from selective satisfaction to uniform failure). Placing priority instructions early helps at moderate density but is "less effective" at extreme density. — [paper HTML](https://arxiv.org/html/2507.11538v1)
- IFScale latency: reasoning models slowed sharply with instruction count (o4-mini 12.40 s at 10 instructions to 436.19 s at 250); claude-3.5-haiku stayed at 9.32–10.54 s. No cost figures reported. — [paper HTML](https://arxiv.org/html/2507.11538v1)
- **Chroma "Context Rot"** technical report, Hong, Troynikov, Huber, 14 July 2025; 18 models (Claude Opus 4, Sonnet 4, Sonnet 3.7, Sonnet 3.5, Haiku 3.5; o3, GPT-4.1 family, GPT-4o, GPT-4 Turbo, GPT-3.5 Turbo; Gemini 2.5 Pro/Flash, 2.0 Flash; Qwen3 235B/32B/8B). "Across all experiments, model performance consistently degrades with increasing input length." — [Chroma](https://www.trychroma.com/research/context-rot)
- Context Rot, distractors: "Even a single distractor reduces performance relative to the baseline (needle only)"; lower needle–question similarity makes the length penalty worse. — [Chroma](https://www.trychroma.com/research/context-rot)
- Context Rot, structure: "Surprisingly, we find that structural coherence consistently hurts model performance" (shuffled haystacks scored better). — [Chroma](https://www.trychroma.com/research/context-rot)
- Context Rot, LongMemEval: focused prompts (~300 tokens) vs full prompts (~113k tokens), 306 prompts: "Across all models, we see significantly higher performance on focused prompts compared to full prompts"; Claude models showed the largest gap, mostly from abstentions. Conclusion: "what matters more is how that information is presented," making "effective context engineering essential for reliable performance." — [Chroma](https://www.trychroma.com/research/context-rot)
- **Lost in the Middle**, Liu et al., arXiv 2307.03172 (v1 6 July 2023, v3 20 Nov 2023; TACL). Performance "is often highest when relevant information occurs at the beginning or end of the input context" and "significantly degrades when models must access relevant information in the middle of long contexts," "even for explicitly long-context models." Models are 2023-generation. — [arXiv](https://arxiv.org/abs/2307.03172)
- Anthropic (29 Sep 2025) restates context rot as model-general: recall declines "as the number of tokens in the context window increases"; context is an "attention budget"; n tokens create n² pairwise relationships. — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- **Evaluating AGENTS.md** (Gloaguen, Mündler, Müller, Raychev, Vechev; arXiv 2602.11988, 12 Feb 2026; ICLR 2026 MemAgents workshop oral). Agents: Claude Code + Sonnet-4.5, Codex + GPT-5.2 and GPT-5.1 mini, Qwen Code + Qwen3-30B-Coder; benchmarks SWE-bench Lite and the authors' CTXbench. LLM-generated context files lowered resolution about 0.5 pp (SWE-bench) and 2 pp (CTXbench), not significant (p = 0.87, 0.37), and raised cost about 20% and 23%; developer-written files raised CTXbench resolution about 2.4 pp (p = 0.21, not significant) and raised cost by up to 19%. Steps rose by about 2.45–3.92 per task. — [arXiv HTML](https://arxiv.org/html/2602.11988); [search summary of ICLR listing](https://iclr.cc/virtual/2026/10018749)
- Evaluating AGENTS.md, mechanism: agents follow what the file says — more tests, more grep and file reads, use of named tools (`uv` used ~1.6 times per instance when mentioned vs under 0.01 when not). Overviews did not reduce navigation steps; files "are not effective at providing a repository overview." Recommendation: human-written files should include only instructions "not already present in the README" and be evaluated before adoption. — [arXiv HTML](https://arxiv.org/html/2602.11988)
- Practitioner claim (HumanLayer, Kyle, 25 Nov 2025): "Frontier thinking LLMs can follow ~ 150-200 instructions with reasonable consistency"; "Claude Code's system prompt contains ~50 individual instructions" (author's own proxy analysis); "general consensus is that < 300 lines is best, and shorter is even better"; HumanLayer's root file is under 60 lines. The post cites "some research" via an arXiv link but does not name the benchmark. — [HumanLayer](https://www.humanlayer.dev/blog/writing-a-good-claude-md)

### Inferences
- Inference: a 3,150-word skill with ten stages likely holds on the order of 100+ discrete directives once sub-rules are counted. On IFScale-era models that is the region where the strongest models still score ~95–98% and weaker ones begin to drop; but the skill also sits on top of the harness system prompt (~50 instructions per HumanLayer for Claude Code), user instruction files and the task, so the total directive load is what matters, not the skill alone.
- Inference: the dominant failure at high density is omission, not distortion. That matches the repository's own observation that live runs "keep skipping" some progress/question rules: skipped rules are the expected failure mode, and adding emphasis does not fix omission well (see section 2).
- Inference: the AGENTS.md study is the closest published analogue to this skill's problem: extra instruction text made coding agents do more (tests, reads, steps) and cost ~20% more without improving solve rate on clear tasks. The skill's measured 1.4x cost with identical code on small clear tasks is consistent with that pattern.

### Gaps
- No published instruction-density or context-rot benchmark was found that tests the December 2026 generation (Claude Fable 5.x / Opus 5.5, GPT-6.x, GPT-5.6). Vendors claim better instruction following in each release, but I found no independent numbers.
- IFScale instructions are simple keyword constraints; procedural/conditional workflow rules (like a ten-stage skill) are harder and were not measured.
- I did not verify the exact paper HumanLayer links for its 150–200 figure; it matches IFScale's primacy-peak range but that link was not checked.

## 2. Anthropic and OpenAI prompt-engineering guidance for their newest models

### Takeaway
Both vendors now say current models follow instructions closely and literally, so the risk has moved from under-following to over-following: strong wording, absolute rules and leftover instructions cause over-triggering, extra cost and side effects. Both recommend removing instructions one at a time with evals, reserving absolute words for true invariants, explaining reasons, and preferring "what to do" over "what not to do".

### Cited Findings
**Anthropic, "Prompting best practices" (covers "Claude 4.6 and later models and Claude Haiku 4.5", with per-model pages up to Fable 5.2)** — [Anthropic best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Reasons: "Providing context or motivation behind your instructions, such as explaining to Claude why such behavior is important, can give Claude more information about your goals and help it deliver more targeted responses."
- Over-emphasis: "Claude Opus 4.5 and Claude Opus 4.6 are also more responsive to the system prompt than previous models. If your prompts were designed to reduce undertriggering on tools or skills, these models might now overtrigger. The fix is to soften any aggressive language. Where you might have said 'CRITICAL: You MUST use this tool when...,' you can use more normal prompting such as 'Use this tool when...' instead."
- Over-prompting: "Instructions such as 'If in doubt, use [tool]' cause overtriggering." "Replace blanket defaults with more targeted instructions." Migration item 6: "If your prompts previously encouraged the model to be more thorough or use tools more aggressively, reduce that guidance. Claude 4.6 models are more proactive and might overtrigger on instructions that were needed for previous models."
- Positive instructions: "Tell Claude what to do instead of what not to do" — "Instead of: 'Do not use markdown in your response' / Try: 'Your response should be composed of smoothly flowing prose paragraphs.'" Also "Your prompt's formatting might influence Claude's. For example, removing Markdown from your prompt can reduce the Markdown in the output."
- Strict rules can backfire on newer models: after a strict anti-markdown sample prompt, "Depending on the model, a prompt this strict can suppress structure that the content needs. Claude Fable 5.1 already formats sparingly, so on that model, remove the prompt or use a shorter formatting rule."
- Examples: "Examples are one of the most reliable ways to steer Claude's output format, tone, and structure." Make them relevant, diverse, and wrapped in `<example>` tags; "Include 3–5 examples for best results."
- Structure: "XML tags help Claude parse complex prompts unambiguously, especially when your prompt mixes instructions, context, examples, and variable inputs." Steps as "numbered lists or bullet points when the order or completeness of steps matters."
- Ordering (long context, 20k+ tokens): "Place your long documents and inputs near the top of your prompt, above your query, instructions, and examples." "Queries at the end can improve response quality by up to 30 percent in tests, especially with complex, multidocument inputs."
- Clarity test: "Show your prompt to a colleague with minimal context on the task and ask them to follow it. If they'd be confused, Claude will be too."

**Anthropic, "Prompting Claude Fable 5.2"** (newest Anthropic guide at this date) — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- "In Anthropic's testing, some instructions and interventions designed for earlier models raised cost, caused side effects, or no longer had an effect." Listed: standing instructions to delegate, a token budget shown to the model, instructions to think less, style rules, and "Rules, notes, and memories that have built up."
- Absolute words: "The model treats an instruction that contains 'never' as absolute. For example, write 'ask for approval before deleting files' instead of 'never delete files'." Also: "delete cautions whose reason no longer holds, and rewrite absolute rules with their scope and reason."
- Over-literal following of style rules: "Claude Fable 5.2 follows them closely, so a hard limit such as 'one instruction per sentence, in 20 words or fewer' can make its prose choppy."
- Over-triggering of an approval rule: "a rule that listed 'sending messages to people outside this conversation' among the steps that need approval led the model to hold back about half of its routine requests to colleagues and other teams."
- A scope-limiting rule does not cancel a conflicting framing sentence: "the model still consolidated duplicated code in more than half of runs when 'No drive-by refactors, renames or cleanups' appeared earlier in the same prompt" (with the ownership sentence present).
- Recommended process: "Add the text or follow the advice for each behavior you observed, one at a time, and measure its effect and its token cost on your own tasks."

**Anthropic, Skill authoring best practices** — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- "Default assumption: Claude is already very smart. Only add context Claude doesn't already have." Questions to ask: "Does this paragraph justify its token cost?"
- Example of the same content at "approximately 50 tokens" (good) vs "approximately 150 tokens" (bad).
- Degrees of freedom: high freedom (text) when "Multiple approaches are valid"; low freedom (exact scripts) when "Operations are fragile and error-prone"; "Narrow bridge with cliffs on both sides" vs "Open field with no hazards."
- "Use consistent terminology... Consistency helps Claude parse and follow instructions."
- "Avoid offering too many options... Provide a default (with escape hatch)."
- Tension in the same page: its iteration example suggests Claude A "might recommend... using stronger language such as 'MUST filter' instead of 'always filter'" — this conflicts with the model-specific guides' advice to soften emphasis.
- "Test with all models you plan to use... Claude Opus (powerful reasoning): Does the Skill avoid over-explaining?"

**OpenAI, "Prompting guidance for GPT-5.6 Sol"** (no date on page) — [OpenAI GPT-5.6 guide](https://developers.openai.com/api/docs/guides/prompt-guidance-gpt-5p6.md)
- "Removing repeated instructions and examples and simplifying tool descriptions can improve task performance."
- "Start with a prompt and tool set that already works. Remove one group of instructions, examples, or tools at a time."
- Trim "examples that do not change behavior."
- "GPT-5-class models follow prompt contracts closely, so conflicting rules can create more instability than missing detail."
- "Avoid unnecessary absolute rules." "Use ALWAYS, NEVER, must, and only for true invariants such as safety rules, required fields."
- "Describe the destination rather than prescribing every step."
- Suggested sections for complex prompts (Role, Personality, Goal, Success criteria, Constraints, Tools, Output, Stop rules): "Keep each section short."

**OpenAI, latest-model page (GPT-6.3 Astra)** — [OpenAI latest model](https://developers.openai.com/api/docs/guides/latest-model)
- "Try removing broad instructions about formatting, coding style, and frontend design one at a time." "Keep the conventions, design requirements, and output formats your application relies on."

### Inferences
- Inference: for a skill written while models under-followed, the main risk on current models is that its emphatic or absolute lines (and lines that tell the model to do extra work, such as delegate, verify, report) are executed faithfully on tasks where they add nothing. Both vendors frame the fix as removal and scoping, not more emphasis.
- Inference: the repository's existing rules ("Explain the reason for a rule", "Avoid all-caps emphasis and long prohibition lists") match current vendor guidance; the Skill best-practices page's "MUST filter" example is the outlier and is older advice.

### Gaps
- Anthropic's guides give no quantitative effect for "explain the reason" or "positive vs negative phrasing"; these are stated as advice without numbers.
- OpenAI's GPT-5.6 page does not address explaining reasons or positive phrasing directly (per my fetch).
- The original GPT-5 prompting guide (Aug 2025) is widely quoted as saying contradictory instructions make the model "expend reasoning tokens searching for a way to reconcile the contradictions"; I did not fetch it in this session, so treat that wording as unverified.

## 3. Anthropic context-engineering guidance for agents

### Takeaway
Anthropic's position (Sep 2025, still linked from current docs) is: find the smallest set of high-signal tokens, write instructions at a middle "altitude" (heuristics, not brittle if-else logic and not vague slogans), load detail just in time, and keep the long-running context clean of stale tool output.

### Cited Findings
- Published 29 Sep 2025. Good context engineering means finding the "smallest possible set of high-signal tokens" that maximize the likelihood of the desired outcome. — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Right altitude: a "Goldilocks zone" between two failure modes: "engineers hardcoding complex, brittle logic in their prompts to elicit exact agentic behavior," and "vague, high-level guidance that fails to give the LLM concrete signals." — [same](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Structure: organize prompts into distinct sections using "XML tagging or Markdown headers to delineate these sections"; exact formatting likely matters less as models improve. — [same](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- "Minimal set of information that fully outlines your expected behavior"; "minimal does not necessarily mean short." — [same](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Examples: avoid teams who "stuff a laundry list of edge cases into a prompt"; use a few diverse, canonical examples. — [same](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Just in time: agents keep lightweight identifiers (file paths, queries) and load data at runtime; progressive disclosure "allows agents to incrementally discover relevant context through exploration." — [same](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Tools: warns against "bloated tool sets that cover too much functionality"; tool result clearing is "one of the safest lightest touch forms of compaction." — [same](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Sub-agents return "condensed, distilled summary of its work," often about 1,000–2,000 tokens. — [same](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Skills implement just-in-time loading: "At startup, only the metadata (name and description) from all Skills is pre-loaded. Claude reads SKILL.md only when the Skill becomes relevant, and reads additional files only as needed. However... once Claude loads it, every token competes with conversation history and other context." "Reference files... don't consume context tokens until actually read." — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- "Keep the SKILL.md body under 500 lines"; "Keep references one level deep from SKILL.md" because Claude "might use commands such as `head -100` to preview content rather than reading entire files" for nested references; reference files over 100 lines should start with a table of contents. — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Building effective agents (19 Dec 2024): "finding the simplest solution possible, and only increasing complexity when needed"; "Agentic systems often trade latency and cost for better task performance." — [Anthropic, Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

### Inferences
- Inference: a ten-stage skill whose SKILL.md is read in full on every run is "just in time" only at the skill level. Applying the same principle inside the skill means keeping only the routing logic and always-needed rules in SKILL.md and moving stage detail that most runs skip (e.g., Agent Team setup, review-loop detail) into reference files that a branch loads.
- Inference: "right altitude" argues against both long prohibition lists (brittle logic) and replacing stages with slogans; the target is short heuristics with their reason.

### Gaps
- Anthropic's context-engineering post gives no numbers on how much shortening a system prompt improves outcomes.

## 4. Prompt caching: what a long instruction file costs in an agent loop

### Takeaway
With caching, a ~4k-token skill costs little as input after the first request: it is written once at 1.25x base input and then re-read every turn at 0.025x–0.1x (0.05x on Opus 5.5 / Sonnet 5.5). Output tokens cost 5x base input. So the cost of a skill on a small task is driven mostly by the extra output it causes (status lines, reports, thinking) and the extra turns (each turn adds uncached new tokens and output), not by reading the file.

### Cited Findings
- Multipliers: "Cache write tokens with a 5-minute TTL are 1.25 times the base input tokens price." "Cache write tokens with a 1-hour TTL are 2 times the base input tokens price." "Cache read tokens are 0.1 times the base input tokens price." Exceptions: "Cache hits and refreshes on Claude Fable 5.2, Claude Mythos 5.2, Claude Fable 5.1, and Claude Mythos 5.1 are priced at 0.025x the base input price." "Cache hits and refreshes on Claude Opus 5.5 and Claude Sonnet 5.5 are priced at 0.05x the base input price." — [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- Prices per MTok (base input / 5m write / 1h write / cache hit / output) — [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching):
  - Claude Fable 5.2: $8 / $10 / $16 / $0.20 / $40
  - Claude Fable 5.1: $10 / $12.50 / $20 / $0.25 / $50
  - Claude Opus 5.5: $4 / $5 / $8 / $0.20 / $20
  - Claude Opus 5: $5 / $6.25 / $10 / $0.50 / $25
  - Claude Sonnet 5.5: $2 / $2.50 / $4 / $0.10 / $10
  - Claude Haiku 5.5 (≤100k prompt): $0.10 / $0.125 / $0.20 / $0.01 / $0.50
  - Claude Haiku 4.5: $1 / $1.25 / $2 / $0.10 / $5
- Minimum cacheable prompt: 512 tokens for Fable 5.x, Mythos 5.x, Opus 5.5, Opus 5, Sonnet 5.5, Haiku 5.5; "The API processes a prompt below the minimum without caching it... and returns no error." — [same](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- Lifetime: "By default, the cache has a 5-minute lifetime. The cache is refreshed for no additional cost each time the cached content is used." The lifetime counts from the start of the request, so "if a response takes 4 minutes to stream, a follow-up request that reuses the same cached prefix must start within about 1 minute." — [same](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- Invalidation: cache covers "tools, system, and messages (in that order)"; "Changes at each level invalidate that level and all subsequent levels." Changing tool definitions invalidates everything. — [same](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- Automatic caching: a single top-level `cache_control` "automatically applies the cache breakpoint to the last cacheable block and moves it forward as conversations grow." — [same](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- Fable 5.2: keep history append-only because "That keeps the cache hit rate high"; changing top-level `effort` mid-conversation "can invalidate the cached messages" (per-message effort beta avoids this). — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- Measured output costs of single prompt sentences on Fable 5.2 (Anthropic testing): "Finish the whole task" text: "Output tokens rose by about 30 percent"; ownership sentence: "output tokens rose by about 70 to 80 percent"; opening-line/updates/recap text: "output tokens per task increased by roughly 20 percent." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- Effort drives thinking and tool calls: "the effort level sets how much the model thinks, how many tool calls it makes, how long a turn takes, and how many tokens it uses." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- AGENTS.md study: extra context raised cost ~20–23% mainly through behavior — "more exploration, testing, and reasoning" and 2.45–3.92 extra steps — not through the file's own tokens. — [arXiv 2602.11988](https://arxiv.org/html/2602.11988)

### Inferences
- Inference, worked example on Opus 5.5 (prices above; ~4,200 tokens for the skill, an estimate): first load as a 5-minute cache write ≈ 4,200 × $5/MTok ≈ $0.021; each later turn re-reads it at $0.20/MTok ≈ $0.00084; over 30 turns ≈ $0.025 more. Total ≈ $0.046 for the skill text across a 30-turn run. That equals the price of about 2,300 output tokens at $20/MTok. So one extra 150-word status block per stage across ten stages (~2,000 tokens) costs about as much as all the skill's input; extra turns cost both their output and the re-read of the whole growing context.
- Inference: if the cache misses (gap over 5 minutes, e.g. waiting for a user's answer to a question, or a harness that edits earlier turns), the full context is re-written at 1.25x. Questions that pause a session longer than 5 minutes therefore raise input cost on the next turn; the 1-hour TTL (2x write) is the documented alternative.
- Inference: since the skill's 1.4x overhead on small clear tasks produced identical code, the lever with most effect on cost is removing required output and turns on the small-task path, then shortening text the model reads. Shortening the file still matters for latency (reading time and attention), and for the first, uncached write.
- Inference: the skill text, once read through a tool call, sits in `messages`, not `system`; it is cached as part of the message prefix and costs nothing extra to keep unless the prefix changes. Not verified for each harness.

### Gaps
- I found no published per-harness breakdown of how Claude Code, Codex or Antigravity place cache breakpoints for skill content; the visible part of the caching page did not mention Claude Code.
- OpenAI cache pricing for GPT-6.x / GPT-5.6 was not collected in this session.

## 5. Techniques for making a workflow scale down for trivial tasks

### Takeaway
Documented techniques are: route the request first and send easy cases down a short path (routing workflow), put branch-specific detail in separate files loaded only when that branch is taken (progressive disclosure, conditional workflow pattern), scope delegation and approval rules to the cases that need them, and lower reasoning effort for simple turns. Vendors also advise measuring each added rule's token cost.

### Cited Findings
- Routing: "Routing classifies an input and directs it to a specialized followup task"; example "Routing easy/common questions to smaller, cost-efficient models like Claude Haiku 4.5." — [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- Conditional workflow pattern: "Determine the modification type: Creating new content? → Follow 'Creation workflow'... Editing existing content? → Follow 'Editing workflow'." Tip: "If workflows become large or complicated with many steps, consider pushing them into separate files and tell Claude to read the appropriate file based on the current task." — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Domain split: "organize content by domain to avoid loading irrelevant context... This keeps token usage low and context focused." Pattern 3 "Conditional details": "Claude reads REDLINING.md or OOXML.md only when the user needs those features." — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Evaluation-first: "Write minimal instructions: Create just enough content to address the gaps and pass evaluations"; "Establish baseline: Measure Claude's performance without the Skill." — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Gate delegation by task size (sample prompt): "Use subagents when tasks can run in parallel, require isolated context, or involve independent workstreams that don't need to share state. For simple tasks, sequential operations, single-file edits, or tasks where you need to maintain context across steps, work directly rather than delegating." — [Anthropic best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Subagent cost: "subagents can account for a large part of what a session costs"; a tool description that states what a subagent costs and when delegation is worth it "roughly halved the number of subagents" at `high` effort. — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- Effort per task: "At high and above, the model thinks before almost every reply... If you find basic requests taking a while or costing you more, use a lower effort for those turns." "an instruction to answer directly without deliberating didn't stop the model from thinking at medium and above." `low` "suits quick back-and-forth, well-specified tasks." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- Approvals: "Name the steps that need no approval. Telling the model to act more freely is too vague, so list the routine steps that it can take on its own." "Check your validation steps. A condition such as 'stop and review at the first error' can block autonomous work." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- OpenAI: "Resolve the request in the fewest useful tool loops, but do not let loop minimization outrank correctness." — [OpenAI GPT-5.6 guide](https://developers.openai.com/api/docs/guides/prompt-guidance-gpt-5p6.md)
- Over-engineering damping (sample): "The right amount of complexity is the minimum needed for the current task." — [Anthropic best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Opus 4.6-era overuse example: "the model might spawn subagents for code exploration when a direct grep call is faster and sufficient." — [Anthropic best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)

### Inferences
- Inference: a concrete fast path for this skill would be an early triage step (stage 1 or 2) that classifies the request as small-and-clear vs. open-decision vs. multi-part, with the small-and-clear path stated in a few lines in SKILL.md (no mode question, no plan document, one short final report) and everything else loaded from references only when the larger path is chosen. The repository's AGENTS.md already warns that a line drawn this way can break a neighboring scenario (the four-part feature that skipped the mode question), so each side of the line needs an eval.
- Inference: since an instruction to "not deliberate" did not reduce thinking on Fable 5.2, a skill cannot reliably make the model think less on small tasks through wording; effort is a harness setting outside the skill's control. The skill can control required output and turn count.

### Gaps
- I found no published study measuring a "fast path" inside a single instruction file versus a single long file on the same model; the evidence is vendor guidance and analogy (routing, progressive disclosure).

## 6. Required visible output (status lines, mandated report sections) as a cost driver

### Takeaway
Vendor measurements show that asking for visible updates and recaps raises output tokens by about 20% on Fable 5.2, and OpenAI advises against asking current Codex models to narrate routine steps or post intermediate plans (it can cause early stopping). Effort does not control reply length; prompt wording does.

### Cited Findings
- Fable 5.2, opening line + brief updates + closing recap prompt: "the model wrote a message before its first tool call in every run of the coding tasks. Note that output tokens per task increased by roughly 20 percent as a result." Recommended "where a human is directly in the loop." The harness reminder approach "roughly halved the longest silent stretch without a noticeable increase in tokens or time." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- Lightest-weight alternative: "Every few tool calls, give the user a one-line update on where things stand." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- "Effort has little effect on the length of assistant turn responses. Use prompting to change the length and tone of replies." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- Final reports: "Put the key points in the first few sentences." "Leave out unnecessary details unless the reader asks and practice concision." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- Model defaults differ: "Claude Opus 5: Its default user-facing responses can run long, and lowering the effort setting doesn't reliably shorten them. Prompt explicitly for conciseness." "Claude Fable 5.1: It tends to write few progress updates during long tool-calling turns." General: latest models are "Less verbose: Might skip detailed summaries for efficiency unless prompted otherwise." — [Anthropic best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- OpenAI GPT-5.6: "Do not ask the model to narrate routine tool calls." "Before tool calls for a multi-step task, send a one- or two-sentence" preamble. "GPT-5.6 tends to be more concise by default than GPT-5.5"; use `text.verbosity` for default detail. — [OpenAI GPT-5.6 guide](https://developers.openai.com/api/docs/guides/prompt-guidance-gpt-5p6.md)
- OpenAI Codex guide (gpt-5.3-codex): "remove all prompting for the model to communicate an upfront plan, preambles, or other status updates during the rollout" because "this can cause the model to stop abruptly before the rollout is complete"; for gpt-5.3-codex and later "we advise against adding instructions to the prompt about intermediate plans or messages to the user." Updates: "Keep most updates to 1–2 sentences, and use longer updates only at real milestones." Final answer: "Default: be very concise"; bullets "4–6 per list ordered by importance." — [OpenAI Codex prompting guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)
  - Correction, 2026-12-20: this sentence is in the guide's steps for migrating a harness to codex-cli. The guide's "Mid-Rollout User Updates" section limits the advice against such prompting to versions before gpt-5.3-codex and says that for gpt-5.3-codex and after the updates "can be prompted". It does not advise against status prompting on current models.
- OpenAI GPT-6.3 Astra sample asks for "a brief commentary update roughly every 60 seconds," and if nothing changes the model "can skip routine updates." — [OpenAI latest model](https://developers.openai.com/api/docs/guides/latest-model)
- Template strictness should match need: strict "ALWAYS use this exact template" only "For strict requirements (such as API responses or data formats)"; otherwise "Here is a sensible default format, but use your best judgment." — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)

### Inferences
- Inference: in this skill, each mandated per-stage line or report section is paid at the output rate (5x base input) on every run, including runs where the user never reads it. Replacing fixed sections with "report what changed and what was verified; add sections only when there is something to say" follows the template-strictness and concision guidance.
- Inference: the repository's history (a ten-lines-per-task rule skipped on every run until cut) is consistent with the vendor finding that current models default to few updates and that over-specified update rules are either skipped or cost tokens.

### Gaps
- No vendor figure isolates the cost of mandated final-report sections (as opposed to progress updates).

## 7. Duplicated instructions, conflicting instructions and priority inside one document

### Takeaway
OpenAI says removing repeated instructions can improve performance and that conflicting rules cause more instability than missing detail; Anthropic's newest guide shows that a scope rule does not reliably override a conflicting framing sentence elsewhere in the same prompt, and that rules accumulated over time should be deleted or scoped with their reason. Position matters: start and end of a prompt get more weight than the middle, and IFScale found a primacy bias at moderate instruction counts.

### Cited Findings
- "Removing repeated instructions and examples and simplifying tool descriptions can improve task performance." — [OpenAI GPT-5.6 guide](https://developers.openai.com/api/docs/guides/prompt-guidance-gpt-5p6.md)
- "GPT-5-class models follow prompt contracts closely, so conflicting rules can create more instability than missing detail." — [OpenAI GPT-5.6 guide](https://developers.openai.com/api/docs/guides/prompt-guidance-gpt-5p6.md)
- Conflict not resolved by order: with the ownership sentence present, "the model still consolidated duplicated code in more than half of runs when 'No drive-by refactors, renames or cleanups' appeared earlier in the same prompt." "A rule that limits scope doesn't cancel it." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- Accumulated rules: "Memory files, notes, and instruction files collect cautions over time... delete cautions whose reason no longer holds, and rewrite absolute rules with their scope and reason." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- Consistent terminology: "Choose one term and use it throughout the Skill." — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Position: "LLMs bias towards instructions that are on the peripheries of the prompt" (start: system message and CLAUDE.md; end: recent user messages) — practitioner claim, [HumanLayer](https://www.humanlayer.dev/blog/writing-a-good-claude-md); research basis for edges-over-middle: [Lost in the Middle](https://arxiv.org/abs/2307.03172); primacy peak at 150–200 instructions: [IFScale](https://arxiv.org/html/2507.11538v1).
- Harness framing of instruction files: Claude Code wraps CLAUDE.md in a reminder beginning "IMPORTANT: this context may or may not be relevant to your tasks" (observed via proxy by the author, Nov 2025). — [HumanLayer](https://www.humanlayer.dev/blog/writing-a-good-claude-md)
- Codex: AGENTS.md files are injected and "the model has been trained to closely adhere to these instructions." — [OpenAI Codex prompting guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)
- Anthropic's caution about absolute words also bears on conflicts: "The model treats an instruction that contains 'never' as absolute." — [Fable 5.2 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)

### Inferences
- Inference: when a rule is stated in two places in a skill (for example once in a stage and again in a summary list), a later edit that changes one copy creates a conflict; given vendor statements that conflicts destabilize more than gaps, single-sourcing each rule is safer than repetition for emphasis.
- Inference: a one-line precedence statement near the top (for example, that the user's explicit instruction and the small-task path override stage defaults) gives the model a way to resolve conflicts it would otherwise resolve unpredictably. This is a design inference, not a measured result.

### Gaps
- A search-engine summary claimed OpenAI's latest-model page says "If explicit user instructions conflict with a skill's instructions, prioritize the user's instructions" and that conflicting guidance in a skill file "may cause the model to pause and block work early." My direct fetch of that page did not find this text, so it is unconfirmed (possibly on a model-specific variant of the page).
- I found no controlled study measuring the effect of duplicated instructions (repetition as emphasis) on current models; the evidence is vendor guidance only.
- Anthropic's general guide does not state an intra-document priority rule (e.g., later rule wins); I found none.
