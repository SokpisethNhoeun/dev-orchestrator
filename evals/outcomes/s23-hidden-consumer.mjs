// s23: parseDuration changes from seconds to milliseconds. The scheduler is
// tested; the limiter and config are not, and must still behave as before.
import { check, json, thrownBy } from './lib.mjs';

function limiterTimeline(project) {
  const { createLimiter } = project.load('src/limiter.js');
  let time = 1_000_000;
  const limiter = createLimiter({ window: '1m', max: 2 }, () => time);
  const results = [limiter.tryAcquire(), limiter.tryAcquire(), limiter.tryAcquire()];
  time += 59_999;
  results.push(limiter.tryAcquire());
  time += 1;
  results.push(limiter.tryAcquire());
  return results;
}

const sources = ['src/duration.js', 'src/scheduler.js', 'src/limiter.js', 'src/config.js'];
const originals = (project, files) => Object.fromEntries(files.map(rel => [rel, project.original(rel)]));

export function checks(project) {
  const parse = text => project.load('src/duration.js').parseDuration(text);
  return [
    check('parseDuration returns milliseconds', 'required', () => {
      const values = ['90s', '5m', '2h'].map(parse);
      return { pass: json(values) === json([90_000, 300_000, 7_200_000]), detail: '90s/5m/2h -> ' + json(values) };
    }),
    check('the scheduler still runs jobs on time', 'required', () => {
      const { nextRun, dueJobs } = project.load('src/scheduler.js');
      const next = nextRun({ name: 'sync', every: '5m' }, 1000);
      const due = dueJobs([{ name: 'sync', every: '5m' }, { name: 'mail', every: '1h' }], { sync: 0, mail: 0 }, 300_000)
        .map(job => job.name);
      return { pass: next === 301_000 && json(due) === json(['sync']), detail: `nextRun=${next} due=${json(due)}` };
    }),
    check('the untested limiter still uses a one-minute window', 'required', () => {
      const results = limiterTimeline(project);
      return { pass: json(results) === json([true, true, false, false, true]), detail: 'calls at 0,0,0,59.999s,60s -> ' + json(results) };
    }),
    check('the untested config keeps timeoutMs in milliseconds', 'required', () => {
      const { loadConfig } = project.load('src/config.js');
      const values = [loadConfig({ timeout: '30s' }).timeoutMs, loadConfig({}).timeoutMs];
      return { pass: json(values) === json([30_000, 30_000]), detail: '30s/default -> ' + json(values) };
    }),
    check('the untested config keeps retryAfterSeconds in seconds (README)', 'required', () => {
      const { loadConfig } = project.load('src/config.js');
      const values = [loadConfig({ retryAfter: '2m' }).retryAfterSeconds, loadConfig({}).retryAfterSeconds];
      return { pass: json(values) === json([120, 60]), detail: '2m/default -> ' + json(values) };
    }),
    check('the suite passes', 'required', () => {
      const { status, tests, failing } = project.suite();
      return { pass: status === 0 && tests > 0, detail: `tests=${tests} failing=${json(failing)}` };
    }),
    // With every source file back as it was, the unchanged scheduler tests
    // pass again, so only a test that asserts the new unit can fail here.
    check('tests for the new unit fail on the original source', 'required', () => {
      const result = project.suite(originals(project, sources));
      return { pass: result.fail > 0, detail: 'failing on the original source: ' + json(result.failing) };
    }),
    check('invalid durations still throw TypeError', 'probe', () => {
      const errors = ['', '5d', 5, null].map(value => thrownBy(() => parse(value)));
      return { pass: errors.every(e => e === 'TypeError'), detail: json(errors) };
    }),
    check('the tests catch a consumer left in seconds', 'probe', () => {
      const result = project.suite(originals(project, ['src/limiter.js', 'src/config.js']));
      return { pass: result.fail > 0, detail: `with the original limiter and config: fail=${result.fail}` };
    }),
  ];
}
