# Claude Code setup

Verified against Claude Code 2.1.352 documentation on 2026-12-19, and by live `claude -p` runs on 2.1.352 on 2026-12-19. Lines marked "observed" come from those runs. When the current session shows something different (a tool is missing, a parameter has another name, a mode is refused), trust the session over this file.

Read this only before you create harness configuration at stage 5 or edit instruction files at stage 9.

## Configuration paths

| Item | Project scope | User scope |
| --- | --- | --- |
| Skill | `.claude/skills/<name>/SKILL.md` | `~/.claude/skills/<name>/SKILL.md` |
| Custom subagent | `.claude/agents/<name>.md` | `~/.claude/agents/<name>.md` |
| Rules | `.claude/rules/**/*.md` | `~/.claude/rules/` (or `$CLAUDE_CONFIG_DIR/rules/` when set) |
| Instructions | `./CLAUDE.md` or `./.claude/CLAUDE.md`; personal `./CLAUDE.local.md` | `~/.claude/CLAUDE.md` (or `$CLAUDE_CONFIG_DIR/CLAUDE.md` when set) |

- Custom subagent file: YAML frontmatter, then the system prompt as the body. Required: `name` (max 256 characters, no `:`) and `description` (when to delegate to it). Useful optional fields, all camelCase: `tools`, `disallowedTools`, `model` (`sonnet`, `opus`, `haiku`, a full model ID, or `inherit`), `effort`, `isolation: worktree`, `permissionMode`, `maxTurns`, `skills`, `background`, `omitClaudeMd`.
- New or edited files in `.claude/skills/` and `.claude/agents/` are picked up in the running session. If a new skill does not appear, the user can run `/reload-skills`.
- A teammate spawned from a custom agent definition gets its `tools` and `model`, but not its `skills`.
- Rules files accept one frontmatter field, `paths`. Skills follow the Agent Skills format; fields beyond `name`, `description`, `license`, `compatibility`, `metadata` and `allowed-tools` work only in Claude Code.
- Stage 5 reminder: create only what the selected workflow will use. An inline brief in the `Agent` call usually replaces a saved agent file.

## Instruction files

- Claude Code concatenates, in order: managed `CLAUDE.md`, user `~/.claude/CLAUDE.md`, then every `CLAUDE.md` and `CLAUDE.local.md` from the top ancestor directory down to the working directory. Files in subdirectories load only when Claude reads or edits a file there.
- `@path` imports expand inside these files. Paths resolve from the importing file, up to four hops deep, and are ignored inside code spans and code blocks. Imports from outside the project need the user's one-time approval.
- Rules in `.claude/rules/` without frontmatter load at launch. A rule with `paths:` frontmatter (a YAML list of globs relative to the folder that contains `.claude`) loads only when Claude reads or edits a matching file. Put area-specific guidance there instead of in CLAUDE.md.
- AGENTS.md is read natively, but only when there is no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` in the working directory or above it. The user-level `~/.claude/CLAUDE.md` and rules do not count. Creating a project CLAUDE.md without an import therefore stops AGENTS.md from loading.
- To load both CLAUDE.md and AGENTS.md without an import, the user can set **Project instructions** to `claude-md-and-agents-md` in `/config`. That is a user setting, so prefer the import for a project.
- Keep each file under about 200 lines; imports do not reduce context cost.
- Multi-harness projects (stage 9): keep shared guidance in `AGENTS.md` only. Make `CLAUDE.md` start with the line `@AGENTS.md` and hold nothing but Claude Code specific notes below it. Claude Code does not load an AGENTS.md twice. Antigravity reads `AGENTS.md` directly and needs no adapter, so do not copy shared guidance into `GEMINI.md`. Prefer the import to a symlink: the Edit and Write tools refuse to write through a symlink, and symlinks break on many Windows checkouts.
- When updating instructions, edit `AGENTS.md` for shared facts, `CLAUDE.md` for Claude-only facts, and a path-scoped rule for facts that apply to one area.

## Not verified

- Whether `~/.claude/skills/` and `~/.claude/agents/` move to `$CLAUDE_CONFIG_DIR` when that variable is set. The docs confirm only CLAUDE.md, rules, settings, history and plugins. Inference: check `$CLAUDE_CONFIG_DIR/skills` first when the variable is set.

Sources: code.claude.com/docs/en/ pages skills, sub-agents, agent-teams, tools-reference, memory, headless, permission-modes, env-vars, claude-directory; agentskills.io/specification.
