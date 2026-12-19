import { compare, readRuns } from './comparison/runs.mjs';

const args = process.argv.slice(2);
const json = args[0] === '--json';
if (json) args.shift();
if (args.length !== 2) {
  console.error('Usage: node evals/compare.mjs [--json] OLD/codex NEW/codex');
  process.exit(2);
}

try {
  const rows = compare(...args.map(readRuns));
  if (json) console.log(JSON.stringify(rows, null, 2));
  else {
    console.table(rows.map(({ id, reason, diff, baseline, candidate }) =>
      reason ? { id, reason } : {
        id, ...diff,
        'input tokens': [baseline.input, candidate.input].map(v => v ?? '?').join(' → '),
        'output tokens': [baseline.output, candidate.output].map(v => v ?? '?').join(' → '),
      }));
    console.log('Menu, waiting and progress are automated. Other checks need evidence-backed grades. n/a means neither run was scored.');
  }
  if (rows.some(row => row.reason || Object.values(row.diff).includes('unpaired'))) process.exitCode = 2;
  else if (rows.some(row => Object.values(row.diff).includes('regressed'))) process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
