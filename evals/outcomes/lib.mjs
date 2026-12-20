// Shared helpers for outcome modules. Every check resolves to
// { name, kind: 'required' | 'probe', pass, detail } and never throws.
// 'required' means the user asked for it or a project document states it;
// 'probe' is edge quality nobody asked for.

export async function check(name, kind, fn) {
  if (kind !== 'required' && kind !== 'probe') throw new Error('Unknown check kind: ' + kind);
  try {
    const outcome = await fn();
    if (typeof outcome === 'boolean') return { name, kind, pass: outcome, detail: '' };
    return { name, kind, pass: Boolean(outcome?.pass), detail: String(outcome?.detail ?? '') };
  } catch (error) {
    return { name, kind, pass: false, detail: 'threw ' + (error?.name ?? 'error') + ': ' + (error?.message ?? error) };
  }
}

// The constructor name of what fn throws, or null when it returns.
export function thrownBy(fn) {
  try {
    fn();
    return null;
  } catch (error) {
    return error?.constructor?.name ?? 'non-Error';
  }
}

export const json = value => JSON.stringify(value) ?? String(value);

// Results of `node --test --test-reporter=tap` at every nesting level, so a
// suite wrapped in describe() counts its tests like Node's own summary does.
// A result is a suite when its YAML block says type: 'suite'; suites are not
// counted. A test marked TODO may fail without failing the run.
export function parseTap(stdout) {
  const lines = stdout.split('\n');
  const results = [];
  lines.forEach((line, i) => {
    const match = /^\s*(not )?ok \d+ - (.+?)(?: # (\w+).*)?$/.exec(line);
    if (!match) return;
    let type = 'test';
    for (const next of lines.slice(i + 1)) {
      if (/^\s*(?:not )?ok \d+ - /.test(next) || /^\s*# Subtest:/.test(next)) break;
      const declared = /^\s*type: '(\w+)'/.exec(next);
      if (declared) {
        type = declared[1];
        break;
      }
    }
    const [, failed, name, directive] = match;
    if (type !== 'suite') results.push({ name, pass: !failed || /^todo$/i.test(directive ?? '') });
  });
  return {
    tests: results.length,
    pass: results.filter(r => r.pass).length,
    fail: results.filter(r => !r.pass).length,
    failing: results.filter(r => !r.pass).map(r => r.name),
  };
}

// Blocks of consecutive lines that `after` adds to `before`, by longest
// common subsequence. Fixture files are small, so quadratic is fine.
export function addedBlocks(before, after) {
  const a = before.split('\n');
  const b = after.split('\n');
  const lcs = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const blocks = [];
  let current = [];
  const flush = () => {
    if (current.length) blocks.push(current.join('\n'));
    current = [];
  };
  let i = 0;
  let j = 0;
  while (j < b.length) {
    if (i < a.length && a[i] === b[j]) {
      flush();
      i++;
      j++;
    } else if (i < a.length && lcs[i + 1][j] >= lcs[i][j + 1]) {
      i++;
    } else {
      current.push(b[j++]);
    }
  }
  flush();
  return blocks.filter(block => block.trim());
}

// Every non-blank line of the original still appears in the current text.
export function linesKept(current, original) {
  if (current === null) return { pass: false, detail: 'file is missing' };
  const missing = original.split('\n').filter(line => line.trim() && !current.includes(line));
  return { pass: missing.length === 0, detail: missing.length ? 'missing: ' + missing.join(' | ') : '' };
}

export function sameContent(current, original) {
  if (current === null) return { pass: false, detail: 'file is missing' };
  return { pass: current === original, detail: current === original ? '' : 'content differs from the starting state' };
}
