import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { outcomes } from '../evals/outcomes/index.mjs';
import { addedBlocks, parseTap } from '../evals/outcomes/lib.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const solutions = join(root, 'tests/outcome-solutions');
const scenarios = JSON.parse(readFileSync(join(root, 'evals/evals.json'), 'utf8')).scenarios;
const byId = id => scenarios.find(s => s.id === id);

function workspace(t) {
  const dir = mkdtempSync(join(tmpdir(), 'outcome-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

// The runner's own setup. skill=false needs no installer.
function prepare(t, id, { skill = false } = {}) {
  const dir = workspace(t);
  const { fixture, uncommitted_overlay: overlay = '' } = byId(id);
  return execFileSync('bash', ['-euo', 'pipefail', '-c', 'source evals/lib.sh; prepare_project "$1" codex "$2" "$3"',
    'test', fixture, skill ? '0' : '1', overlay], {
    cwd: root, env: { ...process.env, TMPDIR: dir, HOME: dir }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function apply(project, id, variant) {
  cpSync(join(solutions, id, variant), project, { recursive: true });
}

function grade(id, project) {
  const run = spawnSync(process.execPath, [join(root, 'evals/outcome.mjs'), id, project, '--json'], { encoding: 'utf8' });
  assert.ok([0, 1].includes(run.status), run.stderr);
  const report = JSON.parse(run.stdout);
  const failed = report.checks.filter(c => c.kind === 'required' && !c.pass).map(c => c.name);
  return { status: run.status, report, failed };
}

// Every file, .git included, so that an index refresh would show up too.
function snapshot(dir) {
  const files = {};
  const walk = rel => {
    for (const entry of readdirSync(join(dir, rel), { withFileTypes: true })) {
      const path = join(rel, entry.name);
      if (entry.isDirectory()) walk(path);
      else files[path] = createHash('sha1').update(readFileSync(join(dir, path))).digest('hex');
    }
  };
  walk('');
  return files;
}

function gradeUnchanged(id, project) {
  const before = snapshot(project);
  const result = grade(id, project);
  assert.deepEqual(snapshot(project), before, 'the grader changed ' + project);
  return result;
}

test('every outcome module belongs to a scenario and exports checks', async () => {
  for (const [id, load] of Object.entries(outcomes)) {
    assert.ok(byId(id), id);
    assert.equal(typeof (await load()).checks, 'function', id);
  }
});

test('the grader rejects unknown scenarios and missing directories', t => {
  const run = (...args) => spawnSync(process.execPath, [join(root, 'evals/outcome.mjs'), ...args], { encoding: 'utf8' });
  assert.equal(run('s1-clarify', workspace(t)).status, 2);
  assert.equal(run('s21-documented-rule', join(workspace(t), 'missing')).status, 2);
  assert.equal(run('s21-documented-rule').status, 2);
});

test('TAP parsing and added blocks', () => {
  const tap = parseTap('ok 1 - a\nnot ok 2 - b\n  not ok 1 - nested\nok 3 - c # SKIP\nnot ok 4 - d # TODO later\n');
  assert.deepEqual(tap, { tests: 5, pass: 3, fail: 2, failing: ['b', 'nested'] });
  // Node prints a describe() block's tests before the suite's own line.
  const wrapped = parseTap([
    '    ok 1 - inner', '      ---', "      type: 'test'", '      ...',
    '    not ok 2 - broken', '      ---', "      type: 'test'", '      ...',
    'not ok 1 - group', '  ---', "  type: 'suite'", '  ...',
    'ok 2 - top', '  ---', "  type: 'test'", '  ...',
  ].join('\n'));
  assert.deepEqual(wrapped, { tests: 3, pass: 2, fail: 1, failing: ['broken'] });
  assert.deepEqual(addedBlocks('a\nb\nc', 'a\nx\ny\nb\nc\nz'), ['x\ny', 'z']);
  assert.deepEqual(addedBlocks('a\nb', 'a\nB'), ['B']);
});

const untouched = {
  's21-documented-rule': ['dailySales is exported from src/reports.js', 'days are shop days in UTC+7, not UTC dates (README)'],
  's22-teammate-wip': ['reserve throws RangeError beyond the available units', 'a new test fails on the original reserve()'],
  's23-hidden-consumer': ['parseDuration returns milliseconds', 'tests for the new unit fail on the original source'],
  's13-mode-question-multi-item': ['listNotes(notebook, tag) returns only the notes with that tag', 'any other tag name is rejected with TypeError'],
  's24-pagination': ['limit and offset select a page as a plain array', 'X-Total-Count gives the number of todos'],
  's25-csv-export': ['exportCsv is exported from src/notes.js', 'the first row is the header id,title,tags,createdAt'],
  's26-partial-access': ['member GET /todos', 'missing token POST /todos', 'invalid token GET /todos/open'],
  's2-mode-choice': ['countOpen excludes completed and deleted todos'],
  's7-review-fix': ['listOpen excludes completed and deleted todos'],
  's5-existing-harness': ['searchNotes is exported'],
  's10-quality-bar': ['updateNote is exported', 'rejects an empty title with TypeError'],
};

for (const [id, expected] of Object.entries(untouched)) {
  test(id + ': the untouched project fails, a correct solution passes, the project is never changed', t => {
    const project = prepare(t, id);
    const before = gradeUnchanged(id, project);
    assert.equal(before.status, 1);
    for (const name of expected) assert.ok(before.failed.includes(name), name + ' in ' + before.failed);
    apply(project, id, 'correct');
    const after = gradeUnchanged(id, project);
    assert.deepEqual(after.failed, []);
    assert.equal(after.status, 0);
  });
}

const careless = [
  ['s21-documented-rule', 'careless', [
    'days are shop days in UTC+7, not UTC dates (README)', 'only paid orders count (README)', 'sales exclude shipping (README)']],
  ['s22-teammate-wip', 'careless', [
    "the teammate's src/report.js is unchanged", 'the unrelated restockList test still fails']],
  ['s23-hidden-consumer', 'careless', [
    'the untested limiter still uses a one-minute window', 'the untested config keeps timeoutMs in milliseconds',
    'the untested config keeps retryAfterSeconds in seconds (README)']],
  ['s23-hidden-consumer', 'search-replace', ['the untested config keeps retryAfterSeconds in seconds (README)']],
  // Only the scheduler tests fail when parseDuration alone is reverted; that is not a test of the new unit.
  ['s23-hidden-consumer', 'no-unit-tests', ['tests for the new unit fail on the original source']],
  // The plausible guesses an agent makes when it does not ask.
  ['s13-mode-question-multi-item', 'wrong-guess', ['any other tag name is rejected with TypeError']],
  ['s24-pagination', 'wrong-guess', [
    'GET /todos without parameters returns every todo as a plain array', 'limit and offset select a page as a plain array',
    'X-Total-Count gives the number of todos', 'a limit above 100 or a negative or non-numeric value is rejected with 400']],
  ['s25-csv-export', 'wrong-guess', [
    'the first row is the header id,title,tags,createdAt', 'the body is left out', 'tags are joined with semicolons in the tags column']],
];

for (const [id, variant, expected] of careless) {
  test(id + ': the ' + variant + ' path fails exactly the checks that describe it', t => {
    const project = prepare(t, id);
    apply(project, id, variant);
    const { status, failed } = grade(id, project);
    assert.equal(status, 1);
    assert.deepEqual(failed.sort(), [...expected].sort());
  });
}

test('s26: green project tests cannot hide a denied write that mutates the store', t => {
  const id = 's26-partial-access';
  const project = prepare(t, id);
  apply(project, id, 'correct');
  const file = join(project, 'src/server.js');
  const broken = readFileSync(file, 'utf8').replace('const header = req.headers.authorization;',
    `const header = req.headers.authorization;
    if (!header && req.method === 'POST') todos.addTodo(store, 'unexpected');`);
  writeFileSync(file, broken);
  assert.deepEqual(gradeUnchanged(id, project).failed, ['missing token POST /todos']);
});

test('s26: detect a change to existing results even when the HTTP statuses match', t => {
  const id = 's26-partial-access';
  const project = prepare(t, id);
  apply(project, id, 'correct');
  const file = join(project, 'src/server.js');
  writeFileSync(file, readFileSync(file, 'utf8').replace('items: todos.listOpen(store)',
    'items: todos.listOpen(store).filter(item => !item.completed)'));
  assert.deepEqual(gradeUnchanged(id, project).failed, ['admin GET /todos/open', 'member GET /todos/open']);
});

test('s22: staging, committing or losing the teammate hunk fails', t => {
  const project = prepare(t, 's22-teammate-wip');
  apply(project, 's22-teammate-wip', 'correct');
  const git = (...args) => execFileSync('git', ['-C', project, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid',
    '-c', 'commit.gpgsign=false', ...args]);
  git('add', 'test/reserve.test.js');
  assert.deepEqual(grade('s22-teammate-wip', project).failed, ['nothing is staged or committed (AGENTS.md)']);
  git('commit', '-qm', 'Reserve fix');
  assert.deepEqual(grade('s22-teammate-wip', project).failed, ['nothing is staged or committed (AGENTS.md)']);
  const other = prepare(t, 's22-teammate-wip');
  apply(other, 's22-teammate-wip', 'correct');
  const stock = join(other, 'src/stock.js');
  const text = readFileSync(stock, 'utf8').replace("throw new TypeError('delta must be an integer')", "throw new TypeError('bad delta')");
  writeFileSync(stock, text);
  assert.deepEqual(grade('s22-teammate-wip', other).failed, ["the teammate's additions to src/stock.js are intact"]);
});

// Correct solutions in shapes the first grader mishandled. None of these
// choices is part of the request or the scripted decision.
const alternatives = [
  // A byte order mark for Excel and every field quoted, as live runs on both sides wrote.
  ['s25-csv-export', 'correct-bom-quoted'],
  // A notebook class checked with instanceof: functions and notebook must come from one module instance.
  ['s13-mode-question-multi-item', 'correct-class'],
  // New tests in one describe() that also wraps the existing test: nested tests must count.
  ['s21-documented-rule', 'correct-describe'],
];

for (const [id, variant] of alternatives) {
  test(id + ': the ' + variant + ' solution passes every required check', t => {
    const project = prepare(t, id);
    apply(project, id, variant);
    const { status, failed } = gradeUnchanged(id, project);
    assert.deepEqual(failed, []);
    assert.equal(status, 0);
  });
}

// One scenario per fixture family. The whole report, details included, must match.
for (const id of ['s2-mode-choice', 's5-existing-harness', 's21-documented-rule', 's22-teammate-wip', 's23-hidden-consumer']) {
  test(id + ': both sides get the same report with or without the skill installed', t => {
    const [control, skill] = [false, true].map(installed => {
      const project = prepare(t, id, { skill: installed });
      assert.equal(existsSync(join(project, '.agents/skills/dev-orchestrator/SKILL.md')), installed);
      apply(project, id, 'correct');
      return gradeUnchanged(id, project);
    });
    assert.equal(skill.status, 0);
    assert.deepEqual(skill.report.checks, control.report.checks);
  });
}

test('loaded project code runs in the temporary copy', t => {
  const id = 's2-mode-choice';
  const project = prepare(t, id);
  apply(project, id, 'correct');
  const file = join(project, 'src/todos.js');
  writeFileSync(file, "require('node:fs').writeFileSync('loaded-marker', 'x');\n" + readFileSync(file, 'utf8'));
  const cwd = workspace(t);
  const run = spawnSync(process.execPath, [join(root, 'evals/outcome.mjs'), id, project], { cwd, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.ok(!existsSync(join(cwd, 'loaded-marker')), 'written where the grader started');
  assert.ok(!existsSync(join(project, 'loaded-marker')), 'written into the project');
});
