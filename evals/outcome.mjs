// Grades the end state of one project with the same checks for either side
// of a paired run. It never writes to the project directory.
// Usage: node evals/outcome.mjs <scenario-id> <project-dir> [--json]
import { existsSync, readFileSync, statSync } from 'node:fs';
import { outcomes } from './outcomes/index.mjs';
import { openProject } from './outcomes/project.mjs';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const [id, projectDir, ...rest] = args.filter(arg => arg !== '--json');
const usage = 'Usage: node evals/outcome.mjs <scenario-id> <project-dir> [--json]\nScenarios: ' +
  Object.keys(outcomes).join(', ');

if (!outcomes[id] || !projectDir || rest.length) {
  console.error(usage);
  process.exit(2);
}
if (!existsSync(projectDir) || !statSync(projectDir).isDirectory()) {
  console.error('Not a directory: ' + projectDir);
  process.exit(2);
}

const { scenarios } = JSON.parse(readFileSync(new URL('./evals.json', import.meta.url), 'utf8'));
const scenario = scenarios.find(s => s.id === id);
const project = openProject(projectDir, { fixture: scenario.fixture, overlay: scenario.uncommitted_overlay });
let results;
try {
  const { checks } = await outcomes[id]();
  results = await Promise.all(await checks(project));
} finally {
  project.close();
}

const required = results.filter(r => r.kind === 'required');
const probes = results.filter(r => r.kind === 'probe');
const passed = required.every(r => r.pass);
if (asJson) {
  console.log(JSON.stringify({ scenario: id, projectDir: project.dir, passed, checks: results }, null, 2));
} else {
  for (const { name, kind, pass, detail } of results) {
    console.log(`${pass ? 'PASS' : 'FAIL'} [${kind}] ${name}${detail ? ' — ' + detail : ''}`);
  }
  const count = list => `${list.filter(r => r.pass).length}/${list.length}`;
  console.log(`required ${count(required)} passed, probes ${count(probes)} passed: ${passed ? 'pass' : 'fail'}`);
}
process.exitCode = passed ? 0 : 1;
