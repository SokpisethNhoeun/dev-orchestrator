// Preflight only prepares disposable projects. --live is the only model-calling mode.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const cwd = fileURLToPath(new URL('.', import.meta.url));
const { scenarios } = JSON.parse(readFileSync(join(cwd, 'evals.json'), 'utf8'));
const standalone = scenarios.filter(s => !s.continues_from);
const [mode, ...ids] = process.argv.slice(2);
const selected = ids.length ? ids.map(id => standalone.find(s => s.id === id)) : standalone;
if (!['--check', '--live'].includes(mode) || selected.includes(undefined) ||
    new Set(ids).size !== ids.length || (mode === '--live' && !ids.length)) {
  console.error('Usage: node evals/pairs.mjs --check [IDs...] | --live ID [IDs...] (standalone IDs only)');
  process.exit(2);
}

const skillPath = '.agents/skills/dev-orchestrator';
const scratch = mkdtempSync(join(resolve(tmpdir()), 'orchestrator-pairs-'));
const bash = (script, args) => execFileSync('bash', ['-euo', 'pipefail', '-c', script, 'preflight', ...args],
  { cwd, encoding: 'utf8', env: { ...process.env, TMPDIR: scratch }, stdio: ['ignore', 'pipe', 'pipe'] }).trimEnd();

// A scenario's starting_failures names every test that must fail before the agent starts.
function startingTests(dir, expectedFailures) {
  const { status, stdout } = spawnSync(process.execPath, ['--test', '--test-reporter=tap'], {
    cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH, HOME: scratch, TMPDIR: scratch },
  });
  const tests = stdout.split('\n').filter(line => /^(not )?ok \d+ - /.test(line)).sort();
  assert.ok(tests.length, 'No fixture tests found');
  assert.equal(status, expectedFailures.length ? 1 : 0, stdout);
  const failing = tests.filter(line => line.startsWith('not ok')).map(line => line.replace(/^not ok \d+ - /, ''));
  assert.deepEqual(failing.sort(), [...expectedFailures].sort(), stdout);
  return tests;
}

function check(scenario) {
  const { id, fixture, uncommitted_overlay: overlay = '' } = scenario;
  const [control, skill] = bash('source ./lib.sh; for arm in 1 0; do prepare_project "$1" codex "$arm" "$2"; done',
    [fixture, overlay]).split('\n');
  assert.ok(!existsSync(join(control, skillPath)), 'Control has a local skill');
  execFileSync('diff', ['-r', join(cwd, '../skills/dev-orchestrator'), join(skill, skillPath)]);
  const application = dir => {
    const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: dir, encoding: 'utf8' });
    return files.split('\0').filter(f => f && !f.startsWith(skillPath + '/')).sort().map(f => [f, readFileSync(join(dir, f))]);
  };
  assert.deepEqual(application(control), application(skill), 'Different application contents for ' + id);
  const status = dir => execFileSync('git', ['status', '--porcelain', '-uall'], { cwd: dir, encoding: 'utf8' });
  assert.equal(status(control), status(skill), 'Starting worktree mismatch for ' + id);
  const prompts = scenario.turns.filter(turn => !turn.when).map(turn => turn.text + '\0').join('');
  assert.equal(bash('source ./lib.sh; unconditional_turns "$1" 0', [id]), prompts);
  const expectedFailures = scenario.starting_failures ?? [];
  const tests = startingTests(control, expectedFailures);
  assert.deepEqual(startingTests(skill, expectedFailures), tests, 'Different starting tests for ' + id);
  console.log(id, 'matched fixture, prompt and starting tests:', tests.length, 'expected failures per side:', expectedFailures.length);
}

try {
  for (const scenario of selected) check(scenario);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
console.log('Preflight passed for ' + selected.length + ' pairs. No model output was graded.');

if (mode === '--live') {
  const candidates = [join(homedir(), skillPath), join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills/dev-orchestrator')];
  if (candidates.some(path => existsSync(path))) {
    throw new Error('A user-level copy could affect the control. Use an isolated profile with no dev-orchestrator installation.');
  }
  const dir = mkdtempSync(join(resolve(tmpdir()), 'orchestrator-live-'));
  const cli = execFileSync('codex', ['--version'], { encoding: 'utf8' }).trim();
  const order = selected.map(({ id }, i) => ({ id, arms: i % 2 ? ['skill', 'control'] : ['control', 'skill'] }));
  writeFileSync(join(dir, 'schedule.json'), JSON.stringify({ cli, order }, null, 2));
  console.log('Private run directory:', dir);
  for (const { id, arms } of order) {
    let failed = false;
    for (const arm of arms) {
      const args = ['run-codex.sh', ...(arm === 'control' ? ['--baseline'] : []), id];
      const result = spawnSync('bash', args, { cwd, stdio: 'inherit', env: { ...process.env, EVALS_RAW_DIR: join(dir, arm) } });
      if (result.status !== 0) failed = true;
    }
    if (failed) {
      console.error('Incomplete pair ' + id + '. Stopped before additional model calls.');
      process.exit(1);
    }
  }
  console.log('Grade correctness and scope on both sides before using compare.mjs --ab.');
}
