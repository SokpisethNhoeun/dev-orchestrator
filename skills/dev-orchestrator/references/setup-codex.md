# Codex setup

Verified against Codex documentation and source (CLI 0.170.0 locally, 0.179.0 latest) on 2026-12-19, and by live `codex exec` runs on CLI 0.170.0 on 2026-12-19, including Single Agent and Subagents runs. Orca interactive choices checked with a user on 2026-12-19.
When this file and the current session disagree, trust what the session shows: your tool list, tool descriptions and tool errors.

Claims marked "(source)" come from the openai/codex source code, not the documentation. Claims marked "(inference)" are conclusions drawn from documented or source facts and were not observed directly. Claims marked "(observed)" come from those live runs.

Read this only before you create harness configuration at stage 5 or edit instruction files at stage 9.

## Configuration paths

| What | Project scope | User scope | Notes |
| --- | --- | --- | --- |
| Skills | `.agents/skills/<name>/SKILL.md`, scanned in every directory from the cwd up to the repo root | `~/.agents/skills/<name>/SKILL.md` | Deprecated: `~/.codex/skills` (`$CODEX_HOME/skills`). Admin: `/etc/codex/skills`. Do not create `.codex/skills`; it is scanned only per source and only in trusted projects. |
| Custom agents | `.codex/agents/<name>.toml` | `~/.codex/agents/<name>.toml` | One agent per file. |
| Command rules | `.codex/rules/*.rules` | `~/.codex/rules/*.rules` | Experimental. Restart after adding. |
| Config | `.codex/config.toml` | `~/.codex/config.toml` | Project file overrides user file. |

- Codex loads a project's `.codex/` config, hooks and rules only when the project is trusted (`projects.<path>.trust_level = "trusted"`). Assume `.codex/agents/` follows the same rule (inference). Changing trust is a global setting and needs the user's authorization.
- `.rules` files are Starlark `prefix_rule(...)` entries that decide whether a command run outside the sandbox is `allow`, `prompt` or `forbidden`. They govern command approval, not instructions; put guidance in `AGENTS.md`.
- A custom agent file requires `name`, `description` and `developer_instructions`. Optional: `model`, `model_reasoning_effort`, `model_reasoning_summary`, `model_verbosity`. `sandbox_mode`, `approval_policy`, `model_provider` and `mcp_servers` in the file are ignored. The `name` field, not the filename, identifies the agent.

```toml
name = "reviewer"
description = "Read-only reviewer for correctness, security and missing tests."
developer_instructions = """
Do not edit files.
Report each finding with a file location and a concrete failure scenario.
"""
```

- Stage 5 creates only what the selected workflow will use. A complete `spawn_agent` brief usually needs no agent file. Create one only when the role will be reused, and remember that instructions cannot make a worker read-only; the sandbox comes from the parent.
- Codex detects new and changed skills automatically; if one does not appear, the user must restart Codex. Restart is needed after `config.toml` changes.

## Instruction files

- Global: `~/.codex/AGENTS.override.md` if present, otherwise `~/.codex/AGENTS.md`; only the first non-empty one is used. `CODEX_HOME` changes the folder.
- Project: Codex walks from the project root (usually the git root) down to the cwd. In each directory it uses at most one file, checking `AGENTS.override.md`, then `AGENTS.md`, then names in `project_doc_fallback_filenames`. Files are joined root first, so files nearer the cwd take precedence. Empty files are skipped.
- `AGENTS.override.md` replaces `AGENTS.md` in its directory. Do not create one in stage 9; update `AGENTS.md`.
- Size: loading stops once the combined size reaches `project_doc_max_bytes`, default 32 KiB. Keep the files short or split guidance into nested directories.
- Discovery runs once per session, so stage 9 edits take effect in the next session, not this one.
- Codex does not read `CLAUDE.md` or `GEMINI.md` unless they are listed in `project_doc_fallback_filenames`, and fallback names are used only where `AGENTS.md` is missing.
- In a multi-harness project, keep `AGENTS.md` as the shared source of instructions, since Codex reads it natively, and point the other harnesses' instruction files at it with their own reference mechanism instead of copying its content.

## Not verified

- Which skill wins when the same name exists in several scopes. The docs say both are kept and shown.
- Whether new custom agent files are picked up without a restart.
- Whether untrusted projects also skip `.codex/agents/`.

Sources: learn.chatgpt.com/docs pages build-skills, custom-prompts, cli/slash-commands, agent-configuration/subagents, agent-configuration/agents-md, agent-configuration/rules, config-file/config-basic, config-file/config-reference, non-interactive-mode.
