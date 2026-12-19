#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/lib.sh"

# Print mode cannot prompt, and one denied command ends the turn with no output,
# so commands run in agy's sandbox with a narrow allow list for this session only
# (--settings is never saved).
AGY_MODE="${EVAL_AGY_MODE:-accept-edits}"
AGY_ALLOW='"command(node)","command(npm test)","command(npm run)","command(npm -v)","command(git status)","command(git diff)","command(git log)","command(git ls-files)","command(ls)","command(cat)","command(find)","command(grep)","command(head)","command(tail)","command(wc)","command(pwd)"'
AGY_SETTINGS="{\"permissions\":{\"allow\":[$AGY_ALLOW]}}"

agy_turn() {
  local proj="$1" run="$2" n="$3" prompt="$4" sid="$5"
  local resume=()
  [ -n "$sid" ] && resume=(--conversation "$sid")
  printf '%s\n' "$prompt" > "$run/turn-$n.prompt.txt"
  (cd "$proj" && agy "${resume[@]}" --sandbox --mode "$AGY_MODE" --settings "$AGY_SETTINGS" --output-format stream-json \
      --print-timeout 10m -p "$prompt") \
    > "$run/turn-$n.raw.jsonl" 2> "$run/turn-$n.stderr.txt" || echo "agy exited $?" >&2
  node -e '
    const fs = require("fs");
    let sid = "", text = "";
    for (const l of fs.readFileSync(process.argv[1], "utf8").split("\n").filter(Boolean)) {
      let e; try { e = JSON.parse(l); } catch { continue; }
      sid = e.conversation_id || sid;
      if (e.event === "result" && e.result) {
        sid = e.result.conversation_id || sid;
        text = e.result.response || "";
      }
    }
    if (sid) fs.writeFileSync(process.argv[2], sid);
    fs.writeFileSync(process.argv[3], text);
  ' "$run/turn-$n.raw.jsonl" "$run/session_id" "$run/turn-$n.final.txt"
}

parse_common_args "$@"
run_scenario antigravity "/dev-orchestrator" agy_turn
