const recommendation = /\(recommended\)/ig;
const countMarks = text => (text.match(recommendation) || []).length;

// Question headings and answer numbers have separate namespaces in grouped menus.
export function checkMenu(final, expected = 1) {
  const groups = [];
  const headings = [];
  let current;
  for (const line of final.split(/\r?\n/)) {
    const plain = line.replace(/^\s*>?\s*/, '').replace(/\*\*/g, '');
    const match = /^(\d+)[.)]\s+(.+)$/.exec(plain);
    if (!match) {
      if (expected > 1 && /^[A-Z][.)]\s+/.test(plain)) {
        if (groups.length !== headings.length) return false;
        headings.push(plain[0]);
        current = undefined;
      }
      continue;
    }
    if (!current || match[1] === '1') {
      if (expected > 1 && headings.length !== groups.length + 1) return false;
      current = [];
      groups.push(current);
    }
    current.push({ number: Number(match[1]), label: match[2] });
  }
  if (expected > 1 && headings.join('') !== 'ABC'.slice(0, expected)) return false;
  return groups.length === expected && countMarks(final) === expected &&
    groups.every(options => options.length >= 2 && options.length <= 4 &&
      options.every(({ number, label }, i) =>
        number === i + 1 && countMarks(label) === (i === 0 ? 1 : 0) &&
        label.replace(recommendation, '').trim().length > 0));
}

export function checkTurn(messages, final, previousStage = 0, compact = false) {
  const bars = messages.flatMap(message =>
    [...message.matchAll(/\[([■□]+)\]\s*(\d+)\/10([^\n]*)/g)]);
  let stage = previousStage;
  let progress = bars.length > 0;
  if (compact && !previousStage && bars[0]?.[2] !== '1') progress = false;
  for (const [, bar, number] of bars) {
    const n = Number(number);
    if (n < 1 || n > 10 || n < stage || (!compact && n > stage + 1) ||
        bar !== '■'.repeat(n) + '□'.repeat(10 - n)) progress = false;
    stage = n;
  }
  const waiting = /\b(?:waiting|awaiting)\b/i.test(bars.at(-1)?.[3] ?? '');
  // A final summary may drop a whole decision. Use the stream only to infer
  // how many menus are due, never as a replacement for the final answer.
  const expected = Math.max(0, ...messages.map(countMarks), countMarks(final));
  const pending = waiting || [2, 3, 8].includes(stage) || expected > 0;
  if (!pending && stage !== 10) progress = false;
  return {
    stage, progress, waiting: pending ? waiting : null,
    menu: pending ? checkMenu(final, Math.max(1, expected)) : null,
    recommendations: countMarks(final),
  };
}
