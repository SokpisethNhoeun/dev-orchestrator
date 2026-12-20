# Map the affected system

Start with the shortest path from a user action to its observable effect. Stop expanding when you know who calls the changed contract, who owns its state and how to test it.

1. Confirm the stack and versions from manifests and lockfiles. Find entry points, configuration, package boundaries, existing components and local test commands. Check the instructions that apply to each affected directory.
2. Trace UI → API → authorization → service → persistence or queue → reader. Include only real components. Identify external dependencies, caches, events, background jobs, callers on older versions and ownership of data.
3. Mark the smallest compatible change. Prefer existing extension points. Explain additional dependencies or a contract break. Identify rollout order and consumers that need regression tests.
4. Split work only where interfaces are settled. Use a short map of component, contract, owner and check. Keep it in task state unless a document is requested.

Example: copying codes touches workspace selection, access enforcement, eligible quantity, clipboard completion and status persistence. Check that a rejected clipboard write cannot mark an item copied. Resolve ambiguous partial success before changing the contract.
