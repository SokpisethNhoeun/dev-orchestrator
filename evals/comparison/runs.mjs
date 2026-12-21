import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { checkTurn } from './checks.mjs';

const { scenarios } = JSON.parse(readFileSync(new URL('../evals.json', import.meta.url), 'utf8'));
const styles = new Map(scenarios.map(s => [s.id, s.progress ?? 'Standard']));

// Folder names add a repeat number and the runner's -baseline and -fallback suffixes.
// s18-baseline is itself a scenario, so try the full stem before stripping.
function styleOf(folder) {
  let stem = folder.replace(/\.\d+$/, '');
  for (let i = 0; i < 3; i++) {
    if (styles.has(stem)) return styles.get(stem);
    stem = stem.replace(/-(?:fallback|baseline)$/, '');
  }
  return 'Standard';
}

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

function readTurn(dir, number, previousStage, style, previousMode) {
  const prefix = join(dir, 'turn-' + number);
  if (existsSync(prefix + '.failed')) throw new Error('runner rejected turn');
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
    ...checkTurn(messages, final, previousStage, style, previousMode),
    ...evidence(prefix + '.grades.json'),
    input: usage?.input_tokens ?? null, cached: usage?.cached_input_tokens ?? null,
    output: usage?.output_tokens ?? null,
  };
}

// Only normalize the two differences that run-codex.sh deliberately adds.
// The scenario itself may end in "-baseline" (s18), so match complete names.
function pairName(name, role) {
  const repeat = name.match(/\.\d+$/)?.[0] ?? '';
  const stem = name.slice(0, name.length - repeat.length);
  for (const { id, fallback } of scenarios) {
    for (const suffix of fallback ? ['', '-fallback'] : ['']) {
      if (stem === id + (role === 'control' ? '-baseline' : '') + suffix) {
        return id + suffix + repeat;
      }
    }
  }
  throw new Error('Unexpected ' + role + ' folder: ' + name);
}

// Only read saved artifacts. Never run generated code or follow project_dir.
export function readRuns(root, role) {
  const runs = new Map();
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^s\d+-/.test(entry.name)) continue;
    const name = role ? pairName(entry.name, role) : entry.name;
    const dir = join(root, entry.name);
    const numbers = new Set();
    for (const file of readdirSync(dir)) {
      const match = /^turn-(\d+)\./.exec(file);
      if (match) numbers.add(Number(match[1]));
    }
    const turns = [...numbers].sort((a, b) => a - b);
    if (!turns.length) throw new Error('No prompts in ' + dir);
    let stage = 0;
    let modeAnnounced = false;
    const history = [];
    for (const n of turns) {
      const id = name + '/' + n;
      try {
        if (n !== history.length + 1 || history.includes(null)) throw new Error('incomplete history');
        let prompt = read(join(dir, 'turn-' + n + '.prompt.txt'));
        if (role && n === 1) {
          const invocation = '$dev-orchestrator ';
          if (prompt.startsWith(invocation) !== (role === 'skill')) throw new Error('wrong invocation');
          if (role === 'skill') prompt = prompt.slice(invocation.length);
        }
        if (!prompt) throw new Error('empty prompt');
        const { modeAnnounced: currentMode, ...result } =
          readTurn(dir, n, stage, styleOf(entry.name), modeAnnounced);
        history.push(prompt);
        runs.set(id, { ...result, history: JSON.stringify(history) });
        stage = result.stage;
        modeAnnounced = currentMode;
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

export function compareArms(control, skill) {
  const rows = compare(readRuns(control, 'control'), readRuns(skill, 'skill'));
  const summary = { skillOnly: 0, controlOnly: 0, bothPass: 0, bothFail: 0, incomplete: 0 };
  const pairs = rows.map(({ id, reason, baseline, candidate }) => {
    if (!reason && [baseline, candidate].some(r => r.correctness === null || r.scope === null)) {
      reason = 'missing correctness or scope grade';
    }
    if (reason) {
      summary.incomplete++;
      return { id, reason };
    }
    const passed = r => r.correctness && r.scope;
    const a = passed(baseline), b = passed(candidate);
    const outcome = a === b ? (a ? 'bothPass' : 'bothFail') : b ? 'skillOnly' : 'controlOnly';
    summary[outcome]++;
    const result = ({ correctness, scope, input, cached, output }) =>
      ({ correctness, scope, input, cached, output });
    return { id, outcome, control: result(baseline), skill: result(candidate) };
  });
  return { summary, pairs };
}
