#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/lib.sh"

codex_turn() {
  local proj="$1" run="$2" n="$3" prompt="$4" sid="$5"
  local cmd=(codex exec -C "$proj" --skip-git-repo-check -s workspace-write --json
             -o "$run/turn-$n.final.txt")
  [ -n "$sid" ] && cmd+=(resume "$sid")
  printf '%s\n' "$prompt" > "$run/turn-$n.prompt.txt"
  (cd "$proj" && "${cmd[@]}" "$prompt") \
    > "$run/turn-$n.raw.jsonl" 2> "$run/turn-$n.stderr.txt" || echo "codex exited $?" >&2
  if [ -z "$sid" ]; then
    node -e '
      const lines = require("fs").readFileSync(process.argv[1], "utf8").split("\n").filter(Boolean);
      for (const l of lines) {
        try { const e = JSON.parse(l); if (e.type === "thread.started") { process.stdout.write(e.thread_id); break; } } catch {}
      }
    ' "$run/turn-$n.raw.jsonl" > "$run/session_id"
  fi
}

parse_common_args "$@"
# Single quotes: the prefix is the literal text $dev-orchestrator.
run_scenario codex '$dev-orchestrator' codex_turn
