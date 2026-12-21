const recommendation = /\(recommended\)/ig;
const countMarks = text => (text.match(recommendation) || []).length;
// An extras menu must let the user stop without extras.
const finishing = /\b(?:finish|without|no extras|none|done|stop)\b/i;

export const progressStyles = ['Standard', 'Detailed', 'Compact'];

// Up to three requirement questions plus the mode question, asked last.
const headingLetters = 'ABCD';

// Question headings and answer numbers have separate namespaces in grouped menus.
export function checkMenu(final, expected = 1, { extras = false } = {}) {
  if (expected > headingLetters.length) return false;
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
  if (expected > 1 && headings.join('') !== headingLetters.slice(0, expected)) return false;
  if (extras && !groups.every(options => options.some(({ label }) => finishing.test(label)))) return false;
  return groups.length === expected && countMarks(final) === expected &&
    groups.every(options => options.length >= 2 && options.length <= 4 &&
      options.every(({ number, label }, i) =>
        number === i + 1 && countMarks(label) === (i === 0 ? 1 : 0) &&
        label.replace(recommendation, '').trim().length > 0));
}

function progressLines(messages) {
  return messages.flatMap((message, index) =>
    [...message.matchAll(/\[([■□]+)\]\s*(\d+)\/10([^\n]*)/g)]
      .map(([, bar, number, rest]) => ({ index, bar, n: Number(number), rest })));
}

// Where a turn may start. A turn after a finished report starts again at 8
// for approved extras, or at 1 for a new task. Any other turn continues from
// the stage where the previous one stopped.
function startOf(bars, previousStage) {
  if (previousStage !== 10 || !bars.length) return { floor: previousStage, stage: previousStage };
  return bars[0].n === 1 ? { floor: 0, stage: 0 } : { floor: 8, stage: 7 };
}

const waitingText = rest => /\b(?:waiting|awaiting)\b/i.test(rest);
// An opening line that names a mode the user asked for stands in for the 3/10
// line. The checker cannot see the request, so it accepts the exact mode names.
const namesMode = rest => /\b(?:Single Agent|Subagents|Agent Team)\b/.test(rest);

// Every style: the opening comes first, numbers never go backwards except a
// restart at 8 after a report, 10/10 appears once and never waits, and the
// mode is stated before any later stage. Standard also needs 7/10 before
// stages 8 to 10 and allows gaps. Detailed needs every line. Compact drops
// 7/10 and every optional line: only the opening, the mode, waits, the
// restart at 8 and the report remain.
export function checkTurn(messages, final, previousStage = 0, style = 'Standard', previousMode = false) {
  if (!progressStyles.includes(style)) throw new Error('Unknown progress style: ' + style);
  const bars = progressLines(messages);
  let { floor, stage } = startOf(bars, previousStage);
  // A turn that starts at 8 is implementing extras, so it may wait there.
  let restarted = floor >= 8 && floor < 10;
  let progress = bars.length > 0;
  if (floor === 0 && bars.length && (bars[0].n !== 1 || bars[0].index !== 0)) progress = false;
  let mode = stage >= 3 || (floor > 0 && previousMode);
  let verified = stage >= 7;
  let reported = false;
  let since = 0;
  bars.forEach(({ bar, n, rest, index }, i) => {
    const waits = waitingText(rest);
    // Extras picked through a question tool after the report restart at 8 in the same turn.
    const restart = n === 8 && reported;
    if (restart) {
      floor = 8;
      stage = 7;
      reported = false;
      restarted = true;
      since = index;
    }
    if (n < 1 || n > 10 || n < floor || bar !== '■'.repeat(n) + '□'.repeat(10 - n)) progress = false;
    if (style === 'Detailed' && n > stage + 1) progress = false;
    if (n > 3 && !mode) progress = false;
    if (style !== 'Compact' && n > 7 && !verified) progress = false;
    const restartLine = n === 8 && (restart || (i === 0 && previousStage >= 8));
    if (style === 'Compact' && ![1, 3, 10].includes(n) && !waits && !restartLine) progress = false;
    if (n === 10 && (reported || waits)) progress = false;
    if (n === 10) reported = true;
    if (n === 3 || (n === 1 && namesMode(rest))) mode = true;
    if (n === 7) verified = true;
    stage = n;
    floor = Math.max(floor, n);
  });
  const waiting = waitingText(bars.at(-1)?.rest ?? '');
  const done = stage === 10;
  // Extras no longer stop a turn at stage 8 or 9 unless the turn is already implementing them.
  if (!done && !restarted && (stage === 8 || stage === 9)) progress = false;
  // A final summary may drop a whole decision. Use the stream only to infer
  // how many menus are due, never as a replacement for the final answer.
  // After a same-turn restart the earlier offer is answered, so count only later messages.
  const expected = Math.max(0, ...messages.slice(since).map(countMarks), countMarks(final));
  return {
    stage, progress, modeAnnounced: mode,
    waiting: done ? null : waiting,
    menu: done ? (expected ? checkMenu(final, expected, { extras: true }) : null)
      : checkMenu(final, Math.max(1, expected)),
    recommendations: countMarks(final),
  };
}
