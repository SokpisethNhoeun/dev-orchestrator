'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { nextRun, dueJobs } = require('../src/scheduler');

test('nextRun adds the interval to the last run', () => {
  assert.equal(nextRun({ name: 'sync', every: '5m' }, 1000), 301000);
});

test('dueJobs returns new jobs and jobs whose interval has passed', () => {
  const jobs = [{ name: 'sync', every: '5m' }, { name: 'mail', every: '1h' }, { name: 'new', every: '90s' }];
  const lastRuns = { sync: 0, mail: 0 };
  assert.deepEqual(dueJobs(jobs, lastRuns, 300000).map((job) => job.name), ['sync', 'new']);
});
