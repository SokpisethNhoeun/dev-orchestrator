# Verify the outcome

Use the project's test commands. Keep one row per requirement for larger changes. Link evidence to the revision or working content it exercised.

| ID | Expected behavior | Check | Result and evidence |
| --- | --- | --- | --- |
| AC-01 | Denied copy leaves status unchanged | Simulate clipboard rejection, reload | Record actual state and check location |

- Establish a baseline before editing when feasible. For repairs reproduce the defect first, preferably with a regression test. Confirm the test fails for the intended reason and passes after the fix. Where reproduction is unavailable, document the trace and its limits.
- Check success, invalid input, boundaries, cancellation and partial failure. Include a neighboring workflow and existing callers. Choose focused tests first, then relevant suites, type checks, lint and builds. Use the real integration when authorized and available. Identify simulated dependencies and remaining integration gaps.
- Distinguish pre-existing failures using the same command and conditions on the original state. Without comparison call the origin unknown. Never weaken an assertion to claim success.
- For each check record passed, failed, skipped with reason or could not run with limitation. Tie evidence to AC IDs. An unmet requirement fails. Missing necessary proof keeps the criterion unverified. Distinguish unrelated baseline failures from the acceptance decision.
- Recheck after integration, repairs and approved extras. Reconcile the final diff including generated files, settings and instructions with scope. Revisit affected verdicts after edits. A changed input invalidates dependent evidence.
- Read-only outputs need accurate findings, cited evidence, explicit uncertainties and an unchanged project. A plan needs dependencies, owners, risks and a check for each outcome.
