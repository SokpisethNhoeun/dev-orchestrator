# Recover without losing work

1. Stop the affected operation. Record the last confirmed state, target, command or action, observed error, active writers and possible side effects. Do not expose secrets.
2. Compare with the starting snapshot and isolate the cause. A pre-existing failure requires evidence from the baseline. A timeout can mean an operation succeeded without an acknowledgement.
3. Choose the smallest safe next step.

| Cause | Response |
| --- | --- |
| Defect | Reproduce, repair the cause within scope, then recheck the failed case and neighbors. |
| Environment or missing tool | Check project-supported alternatives. Preserve permission boundaries and report missing coverage. |
| Transient failure | Check actual completion first. Retry only when safe and bounded. |
| Worker stall or failure | Check status, stop the old writer or isolate it, inspect partial changes and reassign only the remainder. |
| Changed requirement | Pause affected writers, update criteria, invalidate dependent evidence and relay decisions. |
| Partial external effect | Reconcile authoritative records before another attempt. Pause uncertain irreversible actions. |

4. Recheck the integrated state. Retry only with new evidence or changed conditions. If no safe progress is possible, report the smallest blocker, completed and partial work, attempts and options. Stop after three failed review repair rounds per item, including across handoffs.

Never discard unrelated edits. Restore only known changes within authorized scope. Avoid broad resets. On cancellation stop dispatch, stop workers where supported and report active or uncertain operations. Do not initiate new cleanup or rollback that changes user data without authority.
