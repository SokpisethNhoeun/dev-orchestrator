# Match safeguards to consequences

Assess the worst plausible failure, who it affects, whether it can be undone and what evidence would detect it. Reclassify when scope or environment changes.

| Impact | Minimum preparation and evidence |
| --- | --- |
| Low | Inspect neighboring uses. Check the observable result and a regression case. |
| Medium | Trace affected callers. Check a baseline, failure path and integration across boundaries. |
| High | Identify exactly who or what can be affected, compatibility constraints and a recovery owner. Use a disposable environment. Exercise denial, failure and recovery where applicable. |
| Critical | Establish explicit authority for the operation and target, confirm the actual environment, preview impact and define stop conditions. Verify recovery readiness before proceeding. |

Permission to edit a repository does not authorize a production write, payment, irreversible send or access change. Reuse authorization already given for the same operation and target. If required evidence or authority is missing, pause that operation and continue safe independent work.

For irreversible effects, identify compensating actions and their limits. A backup is relevant only if it covers the affected state and can be restored. Never promise rollback of an external effect you cannot reverse.
