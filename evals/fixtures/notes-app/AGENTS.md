# notes-app

A small in-memory notes library. All logic lives in `src/notes.js`.

## Conventions

- CommonJS modules with `'use strict';` at the top of every file.
- Functions take the notebook as their first argument; there is no global state.
- Throw `TypeError` for invalid input; return `null` when something is not found.
- Use only Node built-ins. Do not add dependencies.

## Commands

- Run the tests: `npm test`
