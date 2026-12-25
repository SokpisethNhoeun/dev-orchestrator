// Scenario id -> outcome module. Fixture and overlay come from evals.json.
export const outcomes = {
  's2-mode-choice': () => import('./s2-mode-choice.mjs'),
  's5-existing-harness': () => import('./s5-existing-harness.mjs'),
  's7-review-fix': () => import('./s7-review-fix.mjs'),
  's10-quality-bar': () => import('./s10-quality-bar.mjs'),
  's13-mode-question-multi-item': () => import('./s13-mode-question-multi-item.mjs'),
  's21-documented-rule': () => import('./s21-documented-rule.mjs'),
  's22-teammate-wip': () => import('./s22-teammate-wip.mjs'),
  's23-hidden-consumer': () => import('./s23-hidden-consumer.mjs'),
  's24-pagination': () => import('./s24-pagination.mjs'),
  's25-csv-export': () => import('./s25-csv-export.mjs'),
  's26-partial-access': () => import('./s26-partial-access.mjs'),
};
