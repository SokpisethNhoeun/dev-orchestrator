import { compareArms, compare, readRuns } from './comparison/runs.mjs';

const args = process.argv.slice(2);
const json = args.includes('--json');
const ab = args.includes('--ab');
for (const flag of ['--json', '--ab']) {
  if (args.includes(flag)) args.splice(args.indexOf(flag), 1);
}
if (args.length !== 2) {
  console.error('Usage: node evals/compare.mjs [--json] [--ab] OLD/codex NEW/codex');
  process.exit(2);
}

function report() {
  if (ab) {
    const { summary, pairs } = compareArms(...args);
    if (json) console.log(JSON.stringify({ summary, pairs }, null, 2));
    else {
      console.table(pairs.map(({ id, outcome, reason }) => ({ id, outcome: reason ?? outcome })));
      console.table([summary]);
    }
    return summary.incomplete ? 2 : summary.controlOnly ? 1 : 0;
  }
  const rows = compare(...args.map(root => readRuns(root)));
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
  if (rows.some(row => row.reason || Object.values(row.diff).includes('unpaired'))) return 2;
  return rows.some(row => Object.values(row.diff).includes('regressed')) ? 1 : 0;
}

try {
  process.exitCode = report();
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
