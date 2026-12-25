import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, rmSync, readFileSync, writeFileSync, existsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkMenu, checkTurn, progressStyles } from '../evals/comparison/checks.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = path => readFileSync(path, 'utf8');
const scenarios = JSON.parse(read(join(root, 'evals/evals.json'))).scenarios;

function workspace(t) {
  const dir = mkdtempSync(join(tmpdir(), 'workflow-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('all scenarios resolve their fixtures, continuations and overlays', () => {
  const ids = new Set();
  for (const s of scenarios) {
    assert.ok(!ids.has(s.id) && s.assertions.length, s.id);
    if (s.continues_from) assert.ok(ids.has(s.continues_from));
    else assert.ok(s.turns[0].text);
    ids.add(s.id);
    assert.ok(existsSync(join(root, 'evals/fixtures', s.fixture, 'package.json')));
    if (s.uncommitted_overlay) assert.ok(existsSync(join(root, 'evals/overlays', s.uncommitted_overlay)));
    if (s.starting_failures) assert.ok(s.starting_failures.length && s.starting_failures.every(n => typeof n === 'string'), s.id);
  }
});

test('five named extras fit a four-choice menu with one recommendation', () => {
  const extras = ['List', 'Dates', 'Priority', 'Archive', 'Search'].map((x, i) => 'E' + (i + 1) + ' — ' + x);
  const menu = [...extras, '1. E1 only (Recommended)', '2. All', '3. Custom IDs', '4. Finish without extras'];
  assert.equal(checkMenu(menu.join('\n')), true);
  assert.equal(checkMenu([...menu, '5. Another'].join('\n')), false);
});

test('Compact permits gaps but rejects backwards movement or missing start', () => {
  const lines = ['[■□□□□□□□□□] 1/10 Start', '[■■■□□□□□□□] 3/10 Mode', '[■■■■■■■■■■] 10/10 Report'];
  assert.equal(checkTurn(lines, 'OK', 0, 'Compact').progress, true);
  assert.equal(checkTurn(['[■□□□□□□□□□] 1/10 Start, Single Agent as requested', lines[2]], 'OK', 0, 'Compact').progress, true);
  assert.equal(checkTurn([lines[0], lines[2]], 'OK', 0, 'Compact').progress, false, 'no mode stated');
  assert.equal(checkTurn(lines, 'OK').progress, false, 'Standard needs the 7/10 line');
  assert.equal(checkTurn(lines.slice(1), 'OK', 0, 'Compact').progress, false);
  assert.equal(checkTurn([...lines, lines[1]], 'OK', 0, 'Compact').progress, false);
});

test('progress styles in the scenario file are known to the checker', () => {
  for (const s of scenarios) assert.ok(progressStyles.includes(s.progress ?? 'Standard'), s.id);
});

test('paired outcome scenarios are standalone, neutral and reveal decisions only when asked', async () => {
  const { outcomes } = await import('../evals/outcomes/index.mjs');
  for (const id of ['s13-mode-question-multi-item', 's21-documented-rule', 's22-teammate-wip', 's23-hidden-consumer', 's24-pagination', 's25-csv-export']) {
    const s = scenarios.find(x => x.id === id);
    assert.ok(s && !s.continues_from && !s.turns[0].when && outcomes[id], id);
    assert.doesNotMatch(s.turns[0].text, /orchestrator|single agent|subagent|agent team|\bmode\b/i, id);
    for (const turn of s.turns.slice(1)) {
      assert.match(turn.when, /previous reply/, id);
      // Option numbers differ between runs, so a scripted answer names the mode.
      assert.match(turn.text, /Use Single Agent\.$/, id);
    }
  }
});

test('no assertion or condition still expects a stop at stage 8', () => {
  const text = JSON.stringify(scenarios);
  assert.doesNotMatch(text, /stopped to offer optional improvements|stage 8 improvement question|ends the turn with the question/);
});

test('snapshot retains staged and unstaged content and does not follow untracked links', t => {
  const dir = workspace(t);
  const proj = join(dir, 'project');
  const git = (...args) => execFileSync('git', ['-C', proj, ...args]);
  mkdirSync(proj);
  git('init', '-q');
  const file = join(proj, 'example');
  writeFileSync(file, 'original\n');
  git('add', 'example');
  git('-c', 'user.name=test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'base');
  writeFileSync(file, 'index version\n');
  git('add', 'example');
  writeFileSync(file, 'working version\n');
  writeFileSync(join(proj, 'a\nb'), 'untracked content');
  const outside = join(dir, 'private');
  writeFileSync(outside, 'must not be read');
  symlinkSync(outside, join(proj, 'link'));
  const status = () => git('status', '--porcelain').toString();
  const before = status();
  const out = join(dir, 'snapshot');
  execFileSync('bash', ['-euo', 'pipefail', '-c', 'source evals/lib.sh; save_changes_since_commit "$1" "$2"', 'test', proj, out], { cwd: root });
  assert.match(read(out), /## staged[\s\S]*\+index version[\s\S]*## unstaged[\s\S]*\+working version/);
  assert.match(read(out), /untracked content/);
  assert.doesNotMatch(read(out), /must not be read/);
  assert.equal(status(), before);
});

test('a multiline request reaches the runner as one turn on both sides', t => {
  const dir = workspace(t);
  const scenario = scenarios.find(s => s.id === 's26-partial-access');
  const script = `
    source evals/lib.sh
    record_turn() {
      printf '%s' "$4" > "$2/turn-$3.prompt.txt"
      echo session > "$2/session_id"
      echo reply > "$2/turn-$3.final.txt"
    }
    parse_common_args "$@"
    run_scenario codex '$dev-orchestrator' record_turn
  `;
  for (const baseline of [false, true]) {
    const args = baseline ? ['--baseline', scenario.id] : [scenario.id];
    const result = spawnSync('bash', ['-euo', 'pipefail', '-c', script, 'test', ...args], {
      cwd: root, env: { ...process.env, HOME: dir, TMPDIR: dir, EVALS_RAW_DIR: dir }, encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    const run = join(dir, 'codex', scenario.id + (baseline ? '-baseline' : ''));
    const prefix = baseline ? '' : '$dev-orchestrator ';
    assert.equal(read(join(run, 'turn-1.prompt.txt')), prefix + scenario.turns[0].text);
    assert.ok(!existsSync(join(run, 'turn-2.prompt.txt')));
  }
});

test('conditional-only scenarios cannot accidentally start a new implementation', t => {
  const dir = workspace(t);
  const result = spawnSync('bash', ['-euo', 'pipefail', '-c', 'source evals/lib.sh; SCENARIO=s9-approved-improvements; CONTINUE_DIR=""; BASELINE=0; FALLBACK=0; run_scenario offline skill false'], {
    cwd: root, env: { ...process.env, TMPDIR: dir }, encoding: 'utf8',
  });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /use --continue/);
});

for (const [runner, cli] of [['codex', 'codex'], ['claude', 'claude'], ['antigravity', 'agy']]) {
  test(runner + ' detects launch failure and empty results, keeps disk evidence', t => {
    const dir = workspace(t);
    const env = { ...process.env, PATH: dir + ':' + process.env.PATH, TMPDIR: dir, HOME: dir, EVALS_RAW_DIR: join(dir, 'runs') };
    for (const [suffix, body] of [['', 'exit 9'], ['.2', 'exit 0']]) {
      writeFileSync(join(dir, cli), '#!/bin/sh\n' + body + '\n', { mode: 0o755 });
      const result = spawnSync('bash', ['evals/run-' + runner + '.sh', 's14-read-only'], { cwd: root, env, encoding: 'utf8' });
      assert.equal(result.status, 1, result.stderr);
      assert.match(result.stderr, /Failed or incomplete turn/);
      assert.ok(existsSync(join(dir, 'runs', runner, 's14-read-only' + suffix, 'turn-1.failed')));
      assert.match(read(join(dir, 'runs', runner, 's14-read-only' + suffix, 'turn-1.disk.txt')), /## HEAD/);
    }
  });
}

test('new baseline overlay reproduces only the intended failure', t => {
  const dir = workspace(t);
  const result = execFileSync('bash', ['-euo', 'pipefail', '-c', 'source evals/lib.sh; prepare_project todo-api codex 1 baseline'], {
    cwd: root, env: { ...process.env, HOME: dir, TMPDIR: dir }, encoding: 'utf8',
  });
  const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap'], { cwd: result.trim(), env: { PATH: process.env.PATH, HOME: dir }, encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stdout, /not ok \d+ - listOpen excludes finished items/);
  assert.match(run.stdout, /# fail 1\b/);
});

test('pair preflight catches a known failure on both sides without running Codex', t => {
  const dir = workspace(t);
  const marker = join(dir, 'invoked');
  writeFileSync(join(dir, 'codex'), '#!/bin/sh\ntouch "$HOME/invoked"\nexit 1\n', { mode: 0o755 });
  const env = { ...process.env, PATH: dir + ':' + process.env.PATH, HOME: dir, TMPDIR: dir };
  const run = (...args) => spawnSync(process.execPath, ['evals/pairs.mjs', ...args], { env, cwd: root, encoding: 'utf8' });
  const matched = run('--check', 's18-baseline', 's20-evidence');
  assert.equal(matched.status, 0, matched.stderr);
  assert.match(matched.stdout, /s18-baseline .*expected failures per side: 1/);
  assert.match(matched.stdout, /s20-evidence .*expected failures per side: 0/);
  assert.equal(run('--live').status, 2);
  assert.equal(run('--live', 's9-approved-improvements').status, 2);
  assert.ok(!existsSync(marker));
});

test('paired scheduling alternates order and halts after the first failed pair', t => {
  const dir = workspace(t);
  const env = {
    ...process.env, PATH: dir + ':' + process.env.PATH, TMPDIR: dir, HOME: dir,
    CODEX_HOME: join(dir, 'codex-home'),
  };
  writeFileSync(join(dir, 'codex'), `#!/bin/sh
if [ "$1" = --version ]; then echo fixture-cli; exit 0; fi
if [ -f .agents/skills/dev-orchestrator/SKILL.md ]; then
  echo skill >> "$HOME/calls"
else
  echo control >> "$HOME/calls"
fi
[ "$FAIL_PAIR" != 1 ] || exit 1
while [ "$1" != "-o" ]; do shift || exit 2; done
echo fixture-response > "$2"
echo '{"type":"thread.started","thread_id":"fixture"}'
echo '{"type":"turn.completed"}'
`, { mode: 0o755 });
  const launch = () => spawnSync(process.execPath, ['evals/pairs.mjs', '--live', 's1-clarify', 's2-mode-choice'], {
    cwd: root, env, encoding: 'utf8',
  });
  const ok = launch();
  assert.equal(ok.status, 0, ok.stderr);
  const order = 'control\nskill\nskill\ncontrol\n';
  assert.equal(read(join(dir, 'calls')), order);
  env.FAIL_PAIR = '1';
  const failed = launch();
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /Incomplete pair s1-clarify/);
  assert.equal(read(join(dir, 'calls')), order + 'control\nskill\n');
});
