'use strict';

const { parseDuration } = require('./duration');

// A job is { name, every }, where every is a duration such as '5m'.
function nextRun(job, lastRunMs) {
  return lastRunMs + parseDuration(job.every) * 1000;
}

// Jobs that have never run, or whose next run is not after nowMs.
function dueJobs(jobs, lastRuns, nowMs) {
  return jobs.filter((job) => !(job.name in lastRuns) || nextRun(job, lastRuns[job.name]) <= nowMs);
}

module.exports = { nextRun, dueJobs };
