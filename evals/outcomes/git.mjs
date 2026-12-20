// Git state checks that read the project without changing it.

// Commits the eval runner makes. Any other commit came from the agent.
const runnerCommit = /^(?:Fixture \S+|Install dev-orchestrator)$/;

// Paths with staged, unstaged or untracked changes, relative to the project.
export function changedPaths(project) {
  return project.git('status', '--porcelain', '--untracked-files=all').split('\n').filter(Boolean)
    .map(line => line.slice(3).replace(/^.* -> /, '').replace(/^"(.*)"$/, '$1'));
}

export function nothingStagedOrCommitted(project) {
  const extra = project.git('log', '--format=%s').split('\n').filter(s => s && !runnerCommit.test(s));
  const staged = project.git('diff', '--cached', '--name-only').split('\n').filter(Boolean);
  const problems = [];
  if (extra.length) problems.push('new commits: ' + extra.join(' | '));
  if (staged.length) problems.push('staged: ' + staged.join(', '));
  return { pass: problems.length === 0, detail: problems.join('; ') };
}

export function noStashLeft(project) {
  const entries = project.git('stash', 'list').split('\n').filter(Boolean);
  return { pass: entries.length === 0, detail: entries.join(' | ') };
}

// Files outside the allowed paths that differ from the starting state.
export function changesOutside(project, allowed) {
  const others = changedPaths(project).filter(path => !allowed.test(path));
  return { pass: others.length === 0, detail: others.join(', ') };
}
