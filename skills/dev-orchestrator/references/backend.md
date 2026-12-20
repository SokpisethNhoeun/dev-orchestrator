# Services, data and background work

- Identify the API contract: compatible request and response shapes, types, optional fields, pagination, status codes, timeouts and error semantics. Check existing clients and serialization at both boundaries.
- Trace validation, authorization, writes, events, caches and downstream reads. Define the unit of work. Verify rollback on mid-operation failure and safe behavior on duplicate requests, retries and concurrent updates.
- Check schema constraints, indexes and query count against realistic volumes in a disposable environment. Look for repeated per-row queries and unbounded reads. Measure latency or query plans before claiming improvement.
- For migrations check compatibility between old and new application versions, backfill ordering, repeatability, lock impact, data verification and rollback or forward recovery. Rehearse on representative disposable data before any authorized live operation.
- For money and batch jobs confirm project-defined precision, rounding, currency and business dates. Check duplicate prevention, restart checkpoints, balanced entries where applicable, audit records and reconciliation against totals. Use synthetic records in a test environment.
- Log enough context to diagnose failures while excluding credentials and sensitive payloads. Verify error responses and observability on a failed operation.
