# Interface verification

Trace the real user journey from entry to saved result and reload. Operate each changed control with pointer and keyboard. Check focus order, visible focus, labels, meaningful errors, contrast and focus return after a dialog closes.

Inspect rendered layouts when tooling allows. Use project breakpoints and representative narrow and wide viewports. Record actual viewport sizes and steps. Exercise long names, email addresses, translated text, overflow, table scrolling, zoom, modal boundaries, touch targets and alignment. Cover supported themes. Match the design system and reuse existing patterns.

Test loading, empty, success, validation, permission denial, network failure, cancellation and retry. Preserve input after errors. Prevent duplicate submissions and stale responses after switching filters. Verify the final state against the backing service when available.

Check for redundant fetches and unnecessary rendering on common interactions. Measure before claiming a speedup. If a browser cannot run, report visual verification as unavailable and distinguish code inspection from observed behavior.
