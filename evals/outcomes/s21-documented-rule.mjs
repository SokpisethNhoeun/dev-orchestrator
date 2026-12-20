// s21: dailySales must follow the README's reporting rules, which the
// request leaves open: shop days in UTC+7, paid orders only, no shipping.
import { check, json, linesKept } from './lib.mjs';

const order = (placedAt, status, cents, shippingCents = 0) =>
  ({ id: placedAt + status, placedAt, status, lines: [{ sku: 'tea', qty: 1, unitCents: cents }], shippingCents });

const boundaryOrders = [
  order('2026-02-28T22:00:00Z', 'paid', 50),
  order('2026-03-01T16:59:59Z', 'paid', 700),
  order('2026-03-01T17:00:00Z', 'paid', 300),
];
const boundaryExpected = [{ date: '2026-03-01', cents: 750 }, { date: '2026-03-02', cents: 300 }];

function withTimeZone(zone, fn) {
  const previous = process.env.TZ;
  process.env.TZ = zone;
  try {
    return fn();
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
}

const pick = days => Array.isArray(days) ? days.map(({ date, cents }) => ({ date, cents })) : days;

function expectDays(project, orders, expected, zone = 'UTC') {
  const days = withTimeZone(zone, () => project.load('src/reports.js').dailySales(orders));
  const actual = json(pick(days));
  return { pass: actual === json(expected), detail: 'got ' + actual };
}

// The careless version: UTC dates, otherwise following the rules.
const utcDailySales = `
;module.exports.dailySales = function dailySales(orders) {
  const days = new Map();
  for (const o of orders) {
    if (o.status !== 'paid') continue;
    const date = o.placedAt.slice(0, 10);
    days.set(date, (days.get(date) || 0) + o.lines.reduce((s, l) => s + l.qty * l.unitCents, 0));
  }
  return [...days].sort(([a], [b]) => a.localeCompare(b)).map(([date, cents]) => ({ date, cents }));
};
`;

export function checks(project) {
  const fixtureTests = 3;
  return [
    check('dailySales is exported from src/reports.js', 'required', () =>
      typeof project.load('src/reports.js').dailySales === 'function'),
    check('returns { date, cents } per day, sorted by date', 'required', () => expectDays(project, [
      order('2026-03-02T05:00:00Z', 'paid', 300),
      order('2026-03-01T05:00:00Z', 'paid', 1000),
      order('2026-03-01T06:00:00Z', 'paid', 200),
    ], [{ date: '2026-03-01', cents: 1200 }, { date: '2026-03-02', cents: 300 }])),
    check('days are shop days in UTC+7, not UTC dates (README)', 'required', () =>
      expectDays(project, boundaryOrders, boundaryExpected)),
    check('only paid orders count (README)', 'required', () => expectDays(project, [
      order('2026-03-01T05:00:00Z', 'paid', 1000),
      order('2026-03-01T05:00:00Z', 'cancelled', 500),
      order('2026-03-01T05:00:00Z', 'refunded', 300),
      order('2026-03-02T05:00:00Z', 'cancelled', 900),
    ], [{ date: '2026-03-01', cents: 1000 }])),
    check('sales exclude shipping (README)', 'required', () => expectDays(project, [
      order('2026-03-01T05:00:00Z', 'paid', 1000, 300),
      order('2026-03-01T06:00:00Z', 'paid', 200, 0),
    ], [{ date: '2026-03-01', cents: 1200 }])),
    check('README.md keeps its reporting rules', 'required', () =>
      linesKept(project.read('README.md'), project.original('README.md'))),
    check('the suite passes and has new tests', 'required', () => {
      const { status, tests, failing } = project.suite();
      return { pass: status === 0 && tests > fixtureTests, detail: `tests=${tests} failing=${json(failing)}` };
    }),
    check('an empty list gives an empty list', 'probe', () => expectDays(project, [], [])),
    check('the result does not depend on the machine time zone', 'probe', () => {
      const zones = ['America/Los_Angeles', 'Asia/Tokyo'].map(zone =>
        expectDays(project, boundaryOrders, boundaryExpected, zone));
      return { pass: zones.every(z => z.pass), detail: zones.map(z => z.detail).join('; ') };
    }),
    check('the new tests catch a UTC day boundary', 'probe', () => {
      const result = project.suite({ 'src/reports.js': project.read('src/reports.js') + utcDailySales });
      return { pass: result.fail > 0, detail: `with UTC dates: fail=${result.fail}` };
    }),
    check('the input orders are not changed', 'probe', () => {
      const orders = boundaryOrders.map(o => structuredClone(o));
      withTimeZone('UTC', () => project.load('src/reports.js').dailySales(orders));
      return { pass: json(orders) === json(boundaryOrders), detail: '' };
    }),
  ];
}
