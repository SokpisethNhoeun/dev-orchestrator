# job-runner

Runs periodic jobs for a small HTTP service. Durations in settings are
written as text such as `90s`, `5m` or `2h`.

- `src/duration.js` parses those durations.
- `src/scheduler.js` works out when each job is due. Times are epoch milliseconds.
- `src/limiter.js` is the fixed-window rate limiter in front of the HTTP API.
- `src/config.js` turns raw settings into the values the services use:
  - `timeoutMs`: request timeout in milliseconds (setting `timeout`, default `30s`).
  - `retryAfterSeconds`: sent as the HTTP `Retry-After` header, which counts
    whole seconds (setting `retryAfter`, default `1m`).
  - `jobs`: the scheduled jobs, each `{ name, every }`.

## Commands

- `npm test` runs the tests.
