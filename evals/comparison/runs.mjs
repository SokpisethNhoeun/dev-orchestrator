import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { checkTurn } from './checks.mjs';

const { scenarios } = JSON.parse(readFileSync(new URL('../evals.json', import.meta.url), 'utf8'));
const compactScenarios = new Set(scenarios.filter(s => s.progress === 'Compact').map(s => s.id));

function read(path) {
  return readFileSync(path, 'utf8').trim();
}

const evidenceFields = ['correctness', 'scope', 'review', 'checklist'];

function evidence(path) {
  const grades = existsSync(path) ? JSON.parse(read(path)) : {};
  if (!grades || typeof grades !== 'object' || Array.isArray(grades) ||
      Object.keys(grades).some(name => !evidenceFields.includes(name))) {
    throw new Error('Invalid grade fields');
  }
  const scores = {};
  for (const name of evidenceFields) {
    const grade = grades[name];
    if (grade === undefined) {
      scores[name] = null;
    } else if (typeof grade?.pass === 'boolean' && typeof grade.evidence === 'string' && grade.evidence.trim()) {
      scores[name] = grade.pass;
    } else {
      throw new Error('Missing grade or evidence for ' + name);
    }
  }
  return scores;
}

function readTurn(dir, number, previousStage, compact) {
  const prefix = join(dir, 'turn-' + number);
  const final = read(prefix + '.final.txt');
  const events = read(prefix + '.raw.jsonl').split(/\r?\n/).map(line => JSON.parse(line));
  const completed = events.findLast(event => event.type === 'turn.completed');
  if (!completed || events.some(event => event.type === 'turn.failed') || !final) {
    throw new Error('failed or incomplete turn');
  }
  const messages = events.filter(event => event.type === 'item.completed' &&
    event.item?.type === 'agent_message').map(event => event.item.text);
  const usage = completed.usage;
  return {
    ...checkTurn(messages, final, previousStage, compact),
    ...evidence(prefix + '.grades.json'),
    input: usage?.input_tokens ?? null, cached: usage?.cached_input_tokens ?? null,
    output: usage?.output_tokens ?? null,
  };
}

// Only read saved artifacts. Never run generated code or follow project_dir.
export function readRuns(root) {
  const runs = new Map();
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^s\d+-/.test(entry.name)) continue;
    const dir = join(root, entry.name);
    const numbers = new Set();
    for (const file of readdirSync(dir)) {
      const match = /^turn-(\d+)\./.exec(file);
      if (match) numbers.add(Number(match[1]));
    }
    const turns = [...numbers].sort((a, b) => a - b);
    if (!turns.length) throw new Error('No prompts in ' + dir);
    let stage = 0;
    const history = [];
    for (const n of turns) {
      const id = entry.name + '/' + n;
      try {
        if (n !== history.length + 1 || history.includes(null)) throw new Error('incomplete history');
        const prompt = read(join(dir, 'turn-' + n + '.prompt.txt'));
        if (!prompt) throw new Error('empty prompt');
        const result = readTurn(dir, n, stage, compactScenarios.has(entry.name.split('.')[0].replace(/-baseline$/, '')));
        history.push(prompt);
        runs.set(id, { ...result, history: JSON.stringify(history) });
        stage = result.stage;
      } catch (error) {
        history.push(null);
        runs.set(id, { error: error.code ?? 'invalid or incomplete artifacts' });
      }
    }
  }
  if (!runs.size) throw new Error('No scenario directories in ' + root);
  return runs;
}

const fields = ['menu', 'waiting', 'progress', ...evidenceFields];
export function compare(before, after) {
  const ids = [...new Set([...before.keys(), ...after.keys()])].sort();
  return ids.map(id => {
    const old = before.get(id);
    const current = after.get(id);
    if (!old || !current) return { id, reason: old ? 'missing candidate' : 'missing baseline' };
    if (old.error || current.error) return { id, reason: old.error ?? current.error };
    if (old.history !== current.history) return { id, reason: 'prompt changed' };
    const diff = {};
    for (const field of fields) {
      const a = old[field], b = current[field];
      diff[field] = a === b ? (a === null ? 'n/a' : a ? 'pass' : 'fail') :
        a === null || b === null ? 'unpaired' : b ? 'improved' : 'regressed';
    }
    const { history: oldHistory, ...baseline } = old;
    const { history: newHistory, ...candidate } = current;
    return { id, baseline, candidate, diff };
  });
}
