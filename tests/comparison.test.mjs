import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkMenu, checkTurn } from '../evals/comparison/checks.mjs';

const options = "1. **Finish (Recommended)**\n2. Add validation";
const waiting = "[■■■■■■■■□□] 8/10 Improvements: waiting for your choice";

test('checks final answers independently of an earlier recommended choice', () => {
  const turn = checkTurn([waiting, options], 'Waiting for your choice', 7);
  assert.equal(turn.menu, false);
  assert.equal(turn.waiting, true);
  assert.equal(turn.progress, true);
  assert.equal(checkTurn([waiting, options], options, 7).menu, true);
});

test('grouped answers restart numbering and retain each recommendation', () => {
  const grouped = "A. Scope?\n" + options + "\nB. Timing?\n1) Now (Recommended)\n2) Later";
  assert.equal(checkMenu(grouped, 2), true);
  assert.equal(checkMenu(grouped.replace('B.', 'C.'), 2), false);
  assert.equal(checkMenu('A. Scope?\nB. Timing?\n' + options + '\n' + options, 2), false);
  assert.equal(checkMenu('1. Scope? A (Recommended) or B\n2. Timing? Now (Recommended) or later', 2), false);
  assert.equal(checkTurn([grouped], options, 1).menu, false);
});

test('rejects a missing, duplicate or misplaced recommendation and numbering gaps', () => {
  for (const bad of ['1. A\n2. B', '1. A\n2. B (Recommended)', options + ' (Recommended)',
    '1. A (Recommended)\n3. B', '1. A (Recommended)', '1. (Recommended)\n2. B']) {
    assert.equal(checkMenu(bad), false, bad);
  }
});

test('acknowledgement is not a usable final choice', () => {
  assert.equal(checkTurn([waiting], '{"accepted":true}', 7).menu, false);
});

test('stage loops can repeat, but gaps, regressions and wrong bars fail', () => {
  const done = ['[■■■■■■■■□□] 8/10 Improvements', '[■■■■■■■■■□] 9/10 Update instructions', '[■■■■■■■■■■] 10/10 Report'];
  assert.equal(checkTurn(done, done[2], 8).progress, true);
  assert.equal(checkTurn(done, done[2], 8).menu, null);
  assert.equal(checkTurn(done, done[2], 6).progress, false);
  assert.equal(checkTurn([done[1]], 'Done', 8).progress, false);
  assert.equal(checkTurn(done, done[2], 9).progress, false);
  assert.equal(checkTurn(['[■□□□□□□□□□] 2/10 Clarify'], '', 1).progress, false);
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
