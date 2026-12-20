// Read-only access to a graded project. Code and tests run in a disposable
// copy without .git, and git reads use --no-optional-locks so that even
// `git status` does not refresh the project's index.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTap } from './lib.mjs';

const evalsDir = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);

function readOrNull(path) {
  return existsSync(path) ? readFileSync(path, 'utf8') : null;
}

export function openProject(projectDir, { fixture, overlay } = {}) {
  const dir = resolve(projectDir);
  // Module cache keys are real paths, so resolve any symlinked temp directory.
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'outcome-')));
  const copy = join(root, 'project');
  const skipGit = src => basename(src) !== '.git';
  cpSync(dir, copy, { recursive: true, filter: skipGit });
  // Loaded code runs in the copy, so relative paths it writes land there.
  const startedIn = process.cwd();
  process.chdir(copy);
  const env = { PATH: process.env.PATH, HOME: root, TMPDIR: root };
  let variants = 0;
  let baseSuite;

  function runSuite(cwd) {
    const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap'],
      { cwd, env, encoding: 'utf8', timeout: 120000 });
    return { status: run.status, ...parseTap(run.stdout ?? '') };
  }

  function loadTogether(...rels) {
    for (const key of Object.keys(require.cache)) {
      if (key.startsWith(copy + sep)) delete require.cache[key];
    }
    const load = createRequire(join(copy, 'package.json'));
    return rels.map(rel => load(join(copy, rel)));
  }

  return {
    dir,
    fixture,
    overlay,
    // Current content in the project, or null when the file is missing.
    read: rel => readOrNull(join(dir, rel)),
    // Content when the scenario started: the overlay's version, else the fixture's.
    original(rel) {
      const fromOverlay = overlay ? readOrNull(join(evalsDir, 'overlays', overlay, rel)) : null;
      return fromOverlay ?? (fixture ? readOrNull(join(evalsDir, 'fixtures', fixture, rel)) : null);
    },
    fixtureFile: rel => readOrNull(join(evalsDir, 'fixtures', fixture, rel)),
    // A fresh module graph from the copy for every call. Load everything a
    // check uses in one call, because instances from two graphs differ
    // (classes checked with instanceof, module-level state).
    load: rel => loadTogether(rel)[0],
    loadTogether,
    // The project's own tests, optionally with some files replaced first.
    suite(replacements) {
      if (!replacements) return (baseSuite ??= runSuite(copy));
      const variant = join(root, 'variant-' + ++variants);
      cpSync(copy, variant, { recursive: true });
      for (const [rel, content] of Object.entries(replacements)) {
        mkdirSync(dirname(join(variant, rel)), { recursive: true });
        writeFileSync(join(variant, rel), content);
      }
      return runSuite(variant);
    },
    git(...args) {
      const run = spawnSync('git', ['--no-optional-locks', '-C', dir, ...args], { encoding: 'utf8' });
      if (run.status !== 0) throw new Error('git ' + args[0] + ' failed: ' + (run.stderr || '').trim());
      return run.stdout;
    },
    close() {
      process.chdir(startedIn);
      rmSync(root, { recursive: true, force: true });
    },
  };
}
