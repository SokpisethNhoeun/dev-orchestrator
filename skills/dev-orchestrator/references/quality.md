# Quality bar

Read this before implementing (stage 6) and use it again as the checklist for the review (stage 7). It describes what finished work looks like for the code the task touches.

Take only the parts that fit the task. A command-line fix has no loading state, and a backend change has no layout. Where the project's own instructions or conventions say something different, they win.

## Code

- Follow the conventions already in the project, and reuse its components, helpers and patterns before writing new ones.
- Let names carry the meaning: clear function, variable and class names instead of explanation.
- Write a comment only for something the code cannot say: a non-obvious business rule, an important constraint, or the reason behind a decision. Do not add comments that restate the code. Keep required license headers and tool directives.
- Add a dependency only when the project and the platform do not already do the job.

## Complete behavior

- The agreed workflow works from its first step to its last, not only the first screen or the happy call.
- Every control the change adds or exposes does what its label says. No dead buttons, links, menu items or options.
- Use mock data, stubs or placeholder behavior only when the user agreed to it, and list each one in the final report so nobody mistakes it for the real thing.

## Interface

Applies when the task has a user interface.

- Match the rest of the app: the same components, spacing, wording and interaction patterns.
- Labels say what a control does. The common action takes the fewest steps.
- The layout holds at the screen sizes the app supports.
- Essential controls can be reached and operated by keyboard, are named for assistive technology, and keep readable contrast.

## States

- Handle each state the feature can be in: loading, empty, success, validation error and failure.
- When an operation fails, keep what the user entered, say what went wrong, and say what they can do next.

## Data and security

- Validate input at the boundary that is trusted, which means on the server or in the receiving function. A check in the interface alone helps the user and protects nothing.
- Enforce permissions where the action is carried out. Hiding a control is not enforcement.
- Keep secrets out of code, logs, error messages and instruction files. Refer to environment variables by name only.
- Protect destructive actions that matter, such as delete, overwrite or an irreversible send, with a confirmation or a way to undo.

## Verification

- Exercise the main user workflow and the failure cases that matter, not only the path where everything goes right.
- Report only checks that were actually run, with their real results.

## Using this in review

A gap in code the task wrote or changed is an in-scope defect. Rate it must-fix when it breaks the requested behavior or safety: a control that does nothing, a missing permission check, a leaked secret, lost user input, an unagreed mock. Rate smaller gaps optional.

The same kind of gap in existing code the task did not touch is not part of the task. Keep it as a candidate for the improvements stage.
