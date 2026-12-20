#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/lib.sh"

MODEL="${EVAL_CLAUDE_MODEL:-sonnet}"
# Bash is limited to what the Node fixtures need; no permission bypass.
# --setting-sources project,local: a user-scope copy of the skill would otherwise
# win over the project copy under test (it also keeps user instructions out).
ALLOWED_TOOLS=(
  "Bash(node:*)" "Bash(npm test:*)" "Bash(npm run:*)"
  "Bash(git status:*)" "Bash(git diff:*)" "Bash(git log:*)" "Bash(ls:*)"
  "Bash(printenv CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS)"
)

# Remove the variables that tie a nested claude to a parent session, but keep
# CLAUDE_CONFIG_DIR so the run stays signed in.
drop_parent_session_env() {
  local v
  for v in $(env | sed -n 's/^\(CLAUDE[A-Z_]*\)=.*/\1/p'); do
    [ "$v" = CLAUDE_CONFIG_DIR ] || unset "$v"
  done
}

claude_turn() {
  local proj="$1" run="$2" n="$3" prompt="$4" sid="$5"
  local resume=()
  [ -n "$sid" ] && resume=(--resume "$sid")
  printf '%s\n' "$prompt" > "$run/turn-$n.prompt.txt" || return 1
  (
    drop_parent_session_env
    cd "$proj" || exit 1
    claude -p "$prompt" "${resume[@]}" --model "$MODEL" \
      --output-format stream-json --verbose --setting-sources project,local \
      --permission-mode acceptEdits --allowedTools "${ALLOWED_TOOLS[@]}"
  ) > "$run/turn-$n.raw.jsonl" 2> "$run/turn-$n.stderr.txt" || return $?
  node -e '
    const lines = require("fs").readFileSync(process.argv[1], "utf8").split("\n").filter(Boolean);
    // A run can end with more than one result (for example after a background
    // task finishes), so keep all of them in order.
    let sid = "", results = [];
    for (const l of lines) {
      try { const e = JSON.parse(l); if (e.session_id) sid = e.session_id; if (e.type === "result") results.push(e.result || ""); } catch {}
    }
    const result = results.join("\n\n--- next result ---\n\n");
    require("fs").writeFileSync(process.argv[2], sid);
    require("fs").writeFileSync(process.argv[3], result);
  ' "$run/turn-$n.raw.jsonl" "$run/session_id" "$run/turn-$n.final.txt"
}

parse_common_args "$@"
run_scenario claude "/dev-orchestrator" claude_turn
