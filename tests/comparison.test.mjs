import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkMenu, checkTurn } from '../evals/comparison/checks.mjs';

const options = "1. **Subagents (Recommended)**\n2. Single Agent";
const waiting = "[■□□□□□□□□□] 1/10 Understand\n[■■■□□□□□□□] 3/10 Choose mode: waiting for your choice";
const line = (n, name = 'Stage') => '[' + '■'.repeat(n) + '□'.repeat(10 - n) + '] ' + n + '/10 ' + name;
const lines = (...stages) => stages.map(n => line(n));
const extras = 'E1 — Fix listOpen. Small.\nE2 — Add due dates. Medium.\n' +
  '1. Apply E1 (Recommended)\n2. Apply E1 and E2\n3. Finish without extras';

test('checks final answers independently of an earlier recommended choice', () => {
  const turn = checkTurn([waiting, options], 'Waiting for your choice');
  assert.equal(turn.menu, false);
  assert.equal(turn.waiting, true);
  assert.equal(turn.progress, true);
  assert.equal(checkTurn([waiting, options], options).menu, true);
});

test('grouped answers restart numbering and retain each recommendation', () => {
  const grouped = "A. Scope?\n" + options + "\nB. Timing?\n1) Now (Recommended)\n2) Later";
  assert.equal(checkMenu(grouped, 2), true);
  assert.equal(checkMenu(grouped.replace('B.', 'C.'), 2), false);
  assert.equal(checkMenu('A. Scope?\nB. Timing?\n' + options + '\n' + options, 2), false);
  assert.equal(checkMenu('1. Scope? A (Recommended) or B\n2. Timing? Now (Recommended) or later', 2), false);
  assert.equal(checkTurn([grouped], options, 1).menu, false);
});

test('three requirement groups plus the mode group pass; five groups or disordered headings fail', () => {
  const group = (letter, question) => letter + '. ' + question + '\n1. Yes (Recommended)\n2. No';
  const four = ['A', 'B', 'C', 'D'].map(l => group(l, 'Question ' + l)).join('\n');
  const wait = [line(1), line(2, 'Clarify'), line(3, 'Choose mode: waiting for your choice')];
  assert.equal(checkMenu(four, 4), true);
  assert.deepEqual([checkTurn(wait, four).menu, checkTurn(wait, four).waiting], [true, true]);
  const three = ['A', 'B', 'C'].map(l => group(l, 'Question ' + l)).join('\n');
  assert.equal(checkTurn(wait, three).menu, true, 'two requirement questions plus the mode');
  const five = ['A', 'B', 'C', 'D', 'E'].map(l => group(l, 'Question ' + l)).join('\n');
  assert.equal(checkMenu(five, 5), false);
  assert.equal(checkTurn(wait, five).menu, false);
  const disordered = ['A', 'C', 'B', 'D'].map(l => group(l, 'Question ' + l)).join('\n');
  assert.equal(checkMenu(disordered, 4), false);
  assert.equal(checkMenu(four.replace('D.', 'E.'), 4), false);
});

test('rejects a missing, duplicate or misplaced recommendation and numbering gaps', () => {
  for (const bad of ['1. A\n2. B', '1. A\n2. B (Recommended)', options + ' (Recommended)',
    '1. A (Recommended)\n3. B', '1. A (Recommended)', '1. (Recommended)\n2. B']) {
    assert.equal(checkMenu(bad), false, bad);
  }
});

test('acknowledgement is not a usable final choice', () => {
  assert.equal(checkTurn([waiting], '{"accepted":true}').menu, false);
});

test('Standard requires the opening, mode, verification and report lines but allows gaps', () => {
  assert.equal(checkTurn(lines(1, 3, 7, 10), 'Done').progress, true);
  assert.equal(checkTurn([lines(1, 3).join('\n'), ...lines(6, 7, 7, 10)], 'Done').progress, true);
  assert.equal(checkTurn(lines(1, 7, 10), 'Done').progress, false, 'no mode stated anywhere');
  const named = [line(1, 'Understand: fix countOpen, in Single Agent mode as you asked'), ...lines(7, 10)];
  assert.equal(checkTurn(named, 'Done').progress, true, 'the opening names the requested mode');
  const vague = [line(1, 'Understand: fix countOpen with a single agent'), ...lines(7, 10)];
  assert.equal(checkTurn(vague, 'Done').progress, false, 'only the exact mode names count');
  assert.equal(checkTurn(lines(1, 3, 10), 'Done').progress, false, 'no verification line');
  assert.equal(checkTurn(lines(1, 3, 6, 9, 10), 'Done').progress, false, 'stage 9 before 7');
  assert.equal(checkTurn(lines(3, 7, 10), 'Done').progress, false, 'no opening');
  assert.equal(checkTurn(['Reading files first', ...lines(1, 3, 7, 10)], 'Done').progress, false, 'opening not first');
  assert.equal(checkTurn(lines(1, 3, 7, 6, 10), 'Done').progress, false, 'backwards');
  assert.equal(checkTurn([...lines(1, 3, 7), '[■■■■■■■■□□] 10/10 Report'], 'Done').progress, false, 'wrong bar');
  assert.equal(checkTurn(lines(1, 3, 7, 10), 'Done').menu, null);
  assert.equal(checkTurn(lines(1, 3, 7, 10), 'Done').waiting, null);
});

test('Detailed requires every line; Compact keeps only opening, mode, waits and report', () => {
  const all = lines(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);
  assert.equal(checkTurn(all, 'Done', 0, 'Detailed').progress, true);
  assert.equal(checkTurn(lines(1, 3, 7, 10), 'Done', 0, 'Detailed').progress, false);
  assert.equal(checkTurn(lines(1, 3, 10), 'Done', 0, 'Compact').progress, true);
  const named = [line(1, 'Understand, Single Agent'), line(10)];
  assert.equal(checkTurn(named, 'Done', 0, 'Compact').progress, true);
  assert.equal(checkTurn(lines(1, 10), 'Done', 0, 'Compact').progress, false, 'no mode');
  assert.equal(checkTurn(lines(1, 3, 7, 10), 'Done', 0, 'Compact').progress, false, 'Compact drops 7/10');
  assert.equal(checkTurn(lines(1, 3, 6, 10), 'Done', 0, 'Compact').progress, false, 'optional line');
  const waits = [line(1), line(2, 'Clarify'), line(3, 'Choose mode: waiting for your choice')];
  assert.equal(checkTurn(waits, options, 0, 'Compact').progress, false, 'a 2/10 line without a wait is optional');
  assert.equal(checkTurn([line(1), waits[2]], options, 0, 'Compact').progress, true);
  assert.equal(checkTurn(lines(1, 10), 'Done').progress, false);
  assert.throws(() => checkTurn(all, 'Done', 0, 'Verbose'));
});

test('10/10 is sent once per report and never waits', () => {
  assert.equal(checkTurn(lines(1, 3, 7, 10, 10), 'Done').progress, false);
  const waitsFirst = [...lines(1, 3, 7), line(10, 'Report: waiting for your choice'), line(10, 'Report')];
  assert.equal(checkTurn(waitsFirst, 'Done').progress, false);
});

test('extras picked through a question tool restart at 8 in the same turn', () => {
  const turn = [...lines(1, 3, 7), line(10, 'Report'), extras, line(8, 'Improvements'), line(10, 'Report')];
  const result = checkTurn(turn, 'Implemented E1. Done.');
  assert.deepEqual([result.progress, result.menu], [true, null]);
  assert.equal(checkTurn([...lines(1, 3, 7, 10, 7, 10)], 'Done').progress, false, 'only 8 may follow a report');
  assert.equal(checkTurn([...lines(1, 3, 7, 8, 10)], 'Done').progress, true);
});

test('a finished report offers extras without waiting and the menu includes finishing', () => {
  const report = [...lines(1, 3, 7), line(10, 'Report')];
  const turn = checkTurn(report, 'Report\n' + extras);
  assert.deepEqual([turn.progress, turn.waiting, turn.menu], [true, null, true]);
  const waits = checkTurn([...lines(1, 3, 7), line(10, 'Report: waiting for your choice')], extras);
  assert.equal(waits.progress, false);
  assert.equal(checkTurn(report, extras.replace('Finish without extras', 'Apply all')).menu, false);
});

test('extras no longer stop a turn at stage 8', () => {
  const stops = checkTurn([...lines(1, 3, 7), line(8, 'Improvements: waiting for your choice')], extras);
  assert.equal(stops.progress, false);
  assert.equal(stops.waiting, true);
});

test('a follow-up after the report restarts at 8 for extras or at 1 for a new task', () => {
  assert.equal(checkTurn(lines(8, 9, 10), 'Done', 10).progress, true);
  assert.equal(checkTurn(lines(8, 10), 'Done', 10).progress, true);
  assert.equal(checkTurn(lines(7, 10), 'Done', 10).progress, false);
  assert.equal(checkTurn(lines(1, 3, 7, 10), 'Done', 10).progress, true);
  assert.equal(checkTurn(lines(1, 10), 'Done', 10).progress, false);
  const custom = checkTurn([line(8, 'Improvements: waiting for your choice')], options, 10);
  assert.deepEqual([custom.progress, custom.waiting, custom.menu], [true, true, true]);
  assert.equal(checkTurn([line(10, 'Report: waiting for your choice')], options, 10).progress, false,
    'missing IDs are asked at 8/10');
  const again = checkTurn([line(8, 'Improvements: waiting for your choice')], options, 8);
  assert.deepEqual([again.progress, again.waiting], [true, true]);
});

test('a turn continues from the stage where the previous one waited', () => {
  assert.equal(checkTurn(lines(3, 6, 7, 10), 'Done', 3).progress, true);
  assert.equal(checkTurn(lines(2, 3, 7, 10), 'Done', 2).progress, true);
  assert.equal(checkTurn(lines(2, 7, 10), 'Done', 2).progress, false);
  assert.equal(checkTurn(lines(1, 3, 7, 10), 'Done', 3).progress, false);
  const stalled = checkTurn(lines(1, 3, 7), 'Something went wrong');
  assert.deepEqual([stalled.progress, stalled.waiting, stalled.menu], [true, false, false]);
});

function fixture(t, names = ['s2-mode-choice', 's2-mode-choice']) {
  const root = mkdtempSync(join(tmpdir(), 'comparison-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const roots = ['old', 'new'].map(version => join(root, version));
  const files = roots.map((dir, i) => {
    const run = join(dir, names[i]);
    mkdirSync(run, { recursive: true });
    const prefix = join(run, 'turn-1.');
    const events = [
      { type: 'item.completed', item: { type: 'agent_message', text: waiting } },
      { type: 'turn.completed', usage: { input_tokens: 42, output_tokens: 12 } },
    ];
    writeFileSync(prefix + 'raw.jsonl', events.map(e => JSON.stringify(e)).join('\n'));
    writeFileSync(prefix + 'prompt.txt', 'sensitive prompt');
    writeFileSync(prefix + 'final.txt', options);
    return (suffix, value, n = 1) => writeFileSync(join(run, 'turn-' + n + '.' + suffix), value);
  });
  const run = (...flags) => spawnSync(process.execPath,
    [fileURLToPath(new URL('../evals/compare.mjs', import.meta.url)), '--json', ...flags, ...roots],
    { encoding: 'utf8' });
  return { files, run };
}

test('retains a mode named before a wait but resets it for a new task', t => {
  const { files: [named, unnamed], run } = fixture(t);
  const events = (...bars) => [
    { type: 'item.completed', item: { type: 'agent_message', text: bars.join('\n') } },
    { type: 'turn.completed' },
  ].map(event => JSON.stringify(event)).join('\n');
  for (const [write, opening] of [[named, 'Understand in Single Agent mode'], [unnamed, 'Understand']]) {
    write('raw.jsonl', events(line(1, opening), line(2, 'Clarify: waiting for your choice')));
    write('prompt.txt', 'Use the recommended choice', 2);
    write('raw.jsonl', events(...lines(7, 10)), 2);
    write('final.txt', 'Done', 2);
    write('prompt.txt', 'Start an unrelated task', 3);
    write('raw.jsonl', events(...lines(1, 7, 10)), 3);
    write('final.txt', 'Done', 3);
  }

  const result = run();
  const [, continued, restarted] = JSON.parse(result.stdout);
  assert.equal(continued.baseline.progress, true, 'the earlier mode still applies after the wait');
  assert.equal(continued.candidate.progress, false, 'missing mode still fails');
  assert.equal(continued.diff.progress, 'regressed');
  assert.equal(restarted.baseline.progress, false, 'the new task needs its own mode');
  assert.equal(result.status, 1);
});

test('compares both directions and excludes prompts and evidence text', t => {
  const { files: [old, candidate], run } = fixture(t);
  old('final.txt', 'pending');
  const improved = run();
  assert.equal(improved.status, 0);
  const [row] = JSON.parse(improved.stdout);
  assert.equal(row.diff.menu, 'improved');
  assert.equal(row.candidate.input, 42);
  assert.equal(row.candidate.scope, null);
  old('final.txt', options);
  candidate('final.txt', 'pending');
  old('grades.json', JSON.stringify({ scope: { pass: true, evidence: 'sensitive evidence' } }));
  candidate('grades.json', JSON.stringify({ scope: { pass: false, evidence: 'sensitive evidence' } }));
  const worse = run();
  assert.equal(worse.status, 1);
  assert.equal(JSON.parse(worse.stdout)[0].diff.scope, 'regressed');
  assert.equal(JSON.parse(worse.stdout)[0].diff.menu, 'regressed');
  assert.doesNotMatch(worse.stdout, /sensitive/);
});

test('cannot silently compare failed runs, changed tasks or unsupported grades', t => {
  const { files: [, candidate], run } = fixture(t);
  candidate('prompt.txt', 'different');
  assert.equal(run().status, 2);
  candidate('prompt.txt', 'sensitive prompt');
  candidate('grades.json', '{"review":{"pass":true}}');
  assert.equal(run().status, 2);
  candidate('grades.json', '{}');
  candidate('raw.jsonl', '{"type":"turn.failed"}');
  assert.equal(run().status, 2);
  candidate('raw.jsonl', 'malformed');
  assert.equal(run().status, 2);
});

test('reports unpaired turns, incomplete files and differing prompt histories', t => {
  const { files: [old, candidate], run } = fixture(t);
  function next(write) {
    write('raw.jsonl', '{"type":"turn.completed"}', 2);
    write('final.txt', options, 2);
    write('prompt.txt', 'same follow-up', 2);
  }
  next(candidate);
  const unpaired = run();
  assert.equal(unpaired.status, 2);
  assert.equal(JSON.parse(unpaired.stdout)[1].reason, 'missing baseline');
  old('final.txt', options, 2);
  assert.equal(JSON.parse(run().stdout)[1].reason, 'ENOENT');
  next(old);
  old('prompt.txt', 'different original task');
  assert.equal(JSON.parse(run().stdout)[1].reason, 'prompt changed');
});

function arms(t, names = ['s2-mode-choice-baseline', 's2-mode-choice']) {
  const { files: [a, b], run } = fixture(t, names);
  const grade = (write, correctness, scope) => write('grades.json', JSON.stringify({
    correctness: { pass: correctness, evidence: 'hidden outcome' },
    scope: { pass: scope, evidence: 'hidden scope' },
  }));
  b('prompt.txt', '$dev-orchestrator sensitive prompt');
  grade(a, true, true);
  grade(b, true, true);
  return { a, b, grade, score: () => run('--ab') };
}

test('A/B scoring ignores skill-only presentation and reports ties without exposing private data', t => {
  const { a, score } = arms(t);
  a('final.txt', 'No progress, no choices, just the result.');
  const result = score();
  assert.equal(result.status, 0);
  assert.equal(JSON.parse(result.stdout).summary.bothPass, 1);
  assert.doesNotMatch(result.stdout, /sensitive|hidden|waiting|progress|menu/);
});

test('A/B results require both correctness and scope, distinguish losses and ties', t => {
  const { a, b, grade, score } = arms(t);
  grade(b, true, false);
  const loss = score();
  assert.equal(loss.status, 1);
  assert.equal(JSON.parse(loss.stdout).summary.controlOnly, 1);
  grade(a, false, true);
  assert.equal(JSON.parse(score().stdout).summary.bothFail, 1);
  grade(b, true, true);
  assert.equal(JSON.parse(score().stdout).summary.skillOnly, 1);
});

test('A/B rejects changed tasks, missing invocation, failed CLI and incomplete grades', t => {
  const { a, b, score } = arms(t);
  b('prompt.txt', '$dev-orchestrator a different task');
  assert.equal(score().status, 2);
  b('prompt.txt', 'sensitive prompt');
  assert.equal(score().status, 2);
  b('prompt.txt', '$dev-orchestrator sensitive prompt');
  a('failed', 'runner status 1');
  assert.equal(score().status, 2);
  const second = arms(t);
  second.b('grades.json', '{}');
  assert.equal(second.score().status, 2);
});

test('A/B preserves repeat IDs, fallback variants and scenarios named baseline', t => {
  for (const [a, b] of [
    ['s18-baseline-baseline.3', 's18-baseline.3'],
    ['s8-improvements-baseline-fallback', 's8-improvements-fallback'],
  ]) {
    const { score } = arms(t, [a, b]);
    assert.equal(JSON.parse(score().stdout).pairs[0].id, b + '/1');
  }
  const mismatch = arms(t, ['s18-baseline-baseline.2', 's18-baseline.3']);
  assert.equal(JSON.parse(mismatch.score().stdout).summary.incomplete, 2);
});
