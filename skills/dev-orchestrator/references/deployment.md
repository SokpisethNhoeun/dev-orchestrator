# Version control and release checks

Only perform the operations the user authorized. Keep unrelated work out of the change.

1. Check repository, current branch, base, remote, pending work and intended target. Inspect the exact staged or proposed content, including deletions and generated files. Avoid rewriting shared history.
2. Before integration, confirm acceptance checks, review status and CI for the exact revision. Respect branch protection. Record pending, unavailable or pre-existing failures separately. Recheck relevant evidence after conflict resolution or a changed merge result.
3. Before deployment identify the environment, artifact version, migration order, configuration requirements, previous working release, recovery owner and stop criteria. Confirm the running target matches the authorized target. Preserve a recovery path compatible with the new schema.
4. Observe rollout status, then verify the served revision, health and one representative non-destructive workflow. Watch relevant error and latency signals. A successful build or accepted deployment request alone cannot establish live behavior.
5. On failure stop rollout when authorized, inspect current state, preserve evidence and avoid blind retries. Execute only already authorized recovery operations. Recheck restored service and data consistency. Report any uncertain or partially completed effect.

Report applicable states separately: implemented, tested, reviewed, merged, deployed, live verified. Supply revision, environment, evidence and safe links.
