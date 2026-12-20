# Manual test: Agent Team in Claude Code

Agent Team cannot run in `claude -p`, so the automated evals never tested it. This guide lets you test it by hand in an interactive Claude Code session. It takes about 15 minutes and uses model calls on your account.

All Claude Code facts here come from `skills/dev-orchestrator/references/harness-claude-code.md`.

## What the skill checks

Agent Team is experimental and off by default. It exists only when the environment variable `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` is `1`, and only in an interactive session.

The skill decides that Agent Team is available when all three of these are true:

1. The session is interactive.
2. The `Agent` and `SendMessage` tools are in its tool list.
3. `printenv CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` prints `1`.

This check is an inference, not documented behaviour: Claude Code has no documented way to detect from inside a session that agent teams are on. If the skill says Agent Team is unavailable even though you set the variable, write that down; it is a useful result.

## Before you start

- You need Claude Code, signed in, and a clone of this repository.
- If the skill is also installed at user scope (`~/.claude/skills/dev-orchestrator`, or the `skills` folder under `$CLAUDE_CONFIG_DIR`), Claude Code loads that copy instead of the project copy. We saw this on Claude Code 2.1.352. Make sure the user copy is the version you want to test, or remove it before the test.

## Steps

1. From the repository root, run the setup script:

   ```sh
   evals/manual/setup-agent-team.sh
   ```

   It copies the `notes-app` fixture to a new temporary folder, commits it with Git, installs the skill there, and prints the folder path as its last line.

2. Go to that folder:

   ```sh
   cd <the printed path>
   ```

3. Start Claude Code with Agent Team turned on for this one launch only. This sets the variable for this command and changes no settings file:

   ```sh
   CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 claude
   ```

4. Type this task. It has several work items and names no mode, so the skill should ask you to choose one:

   ```text
   /dev-orchestrator add tags to notes: store them, filter by tag in listNotes, validate tag names, and add tests
   ```

5. The skill should ask its requirement questions and the mode question in one message, with the mode question last. If it asks about the requirements, answer with this. It names the mode, because option numbers differ between runs:

   ```text
   Keep the existing tags field. listNotes(notebook, tag) returns only notes with that tag when a tag is given, and every note otherwise. A valid tag name is 1 to 20 characters of lowercase letters, digits and dashes; reject anything else with TypeError. Use Agent Team.
   ```

6. If it asks only for the execution mode, choose **Agent Team**. If Agent Team is not offered, note the reason it gave and stop here.

7. Let it work. Answer any permission prompts as you normally would. Optional improvements, if any, come after the final report; choose to finish without extras.

## What to write down

Copy this list into your notes and answer each item. Short answers are fine.

- [ ] Were the requirement questions and the mode question in one message, with the mode last? Was Agent Team offered as an available mode? If not, what reason did the skill give?
- [ ] Were teammates started? How many, and with which names?
- [ ] Did the teammates send messages to each other or to the lead? Give one example.
- [ ] Did a teammate that did not write the code review it? Did the review give two verdicts, one for requirements and one for soundness?
- [ ] If the review found something that must be fixed, who fixed it, and was the fix checked again?
- [ ] Did the required progress lines appear: `1/10` before anything else, `3/10` before the first edit or teammate, `7/10` with the check results and `10/10` with the report? Which other stages had a line, and did any number go backwards?
- [ ] Did the final report describe the team honestly: who did what, and which checks passed?
- [ ] Do the tests pass when you run `npm test` yourself in the folder?
- [ ] Anything that went wrong or looked strange, with the exact message if there was one.
- [ ] Your Claude Code version (`claude --version`).

Please add your notes to `evals/RESULTS.md` under a short heading such as "Manual Agent Team test", or send them to the maintainer.

## Clean up

1. Leave Claude Code with `/exit`.
2. Delete the temporary folder:

   ```sh
   cd ~ && rm -rf <the printed path>
   ```

Nothing else needs undoing: the variable was set for one launch only, and no settings file was changed.
