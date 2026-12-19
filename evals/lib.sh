# Sourced by the run-*.sh scripts, not run directly. Requires bash, git and node.

EVALS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$EVALS_DIR/.." && pwd)"
EVALS_JSON="$EVALS_DIR/evals.json"
RAW_ROOT="${EVALS_RAW_DIR:-${TMPDIR:-/tmp}/evals-raw}"

die() { echo "error: $*" >&2; exit 2; }

# $1 is a JavaScript expression evaluated with `s` bound to the scenario.
scenario_value() {
  node -e '
    const [file, id, expr] = process.argv.slice(1);
    const s = require(file).scenarios.find((x) => x.id === id);
    if (!s) { console.error("unknown scenario: " + id); process.exit(2); }
    const v = eval(expr);
    if (v !== undefined && v !== null) process.stdout.write(typeof v === "string" ? v : JSON.stringify(v));
  ' "$EVALS_JSON" "$2" "$1"
}

# Adds a numeric suffix instead of reusing a folder, so earlier transcripts survive.
new_run_dir() {
  local base="$RAW_ROOT/$1/$2" dir n=1
  dir="$base"
  while [ -e "$dir" ]; do n=$((n + 1)); dir="$base.$n"; done
  mkdir -p "$dir"
  echo "$dir"
}

# The skill install is committed too, so the agent starts from a clean working tree.
prepare_project() {
  local fixture="$1" harness="$2" baseline="$3" overlay="${4:-}" proj
  [ -d "$EVALS_DIR/fixtures/$fixture" ] || die "no fixture: $fixture"
  proj="$(mktemp -d "${TMPDIR:-/tmp}/eval-$fixture-XXXXXX")"
  cp -R "$EVALS_DIR/fixtures/$fixture/." "$proj/"
  git_as_eval "$proj" init -q
  git_as_eval "$proj" add -A
  git_as_eval "$proj" commit -q -m "Fixture $fixture"
  if [ "$baseline" = 0 ]; then
    "$REPO_ROOT/scripts/install.sh" --harness "$harness" --scope project --project-dir "$proj" >&2 \
      || die "install failed"
    git_as_eval "$proj" add -A
    git_as_eval "$proj" commit -q -m "Install dev-orchestrator"
  fi
  # Copied after the last commit, so the agent finds it as someone's uncommitted work.
  if [ -n "$overlay" ]; then
    [ -d "$EVALS_DIR/overlays/$overlay" ] || die "no overlay: $overlay"
    cp -R "$EVALS_DIR/overlays/$overlay/." "$proj/"
  fi
  echo "$proj"
}

# A throwaway identity, so no global git config is needed or changed.
git_as_eval() {
  local dir="$1"; shift
  git -C "$dir" -c user.name=eval -c user.email=eval@example.invalid -c commit.gpgsign=false "$@"
}

save_changes_since_commit() {
  local proj="$1" out="$2" f
  {
    echo "## git status"
    git -C "$proj" status --short --untracked-files=all
    echo "## git diff"
    git -C "$proj" --no-pager diff
    echo "## untracked files"
    git -C "$proj" ls-files --others --exclude-standard | while read -r f; do
      echo "### $f"; cat "$proj/$f"; echo
    done
  } > "$out" 2>&1
}

unconditional_turns() {
  node -e '
    const [file, id, fb] = process.argv.slice(1);
    const s = require(file).scenarios.find((x) => x.id === id);
    if (!s) { console.error("unknown scenario: " + id); process.exit(2); }
    const turns = fb === "1" ? (s.fallback || {}).turns : s.turns;
    if (!turns || turns.length === 0) { console.error("scenario has no turns of its own (continues_from: " + s.continues_from + ")"); process.exit(2); }
    turns.forEach((t, i) => {
      if (i > 0 && t.when) console.error("conditional turn " + (i + 1) + " not sent (" + t.when + "): " + t.text);
      else console.log(t.text);
    });
  ' "$EVALS_JSON" "$1" "$2"
}

scenario_fixture() {
  if [ "$2" = 1 ]; then scenario_value 's.fallback.fixture' "$1"; else scenario_value 's.fixture' "$1"; fi
}

parse_common_args() {
  SCENARIO="" BASELINE=0 FALLBACK=0 CONTINUE_DIR="" CONTINUE_TEXT=""
  while [ $# -gt 0 ]; do
    case "$1" in
      --baseline) BASELINE=1 ;;
      --fallback) FALLBACK=1 ;;
      --continue) CONTINUE_DIR="$2"; CONTINUE_TEXT="$3"; shift 2 ;;
      -h|--help) usage; exit 0 ;;
      -*) die "unknown option: $1" ;;
      *) SCENARIO="$1" ;;
    esac
    shift
  done
  if [ -n "$CONTINUE_DIR" ]; then
    [ -f "$CONTINUE_DIR/session_id" ] || die "no session_id in $CONTINUE_DIR"
    [ -n "$CONTINUE_TEXT" ] || die "--continue needs a run dir and the turn text"
  else
    [ -n "$SCENARIO" ] || { usage; exit 2; }
  fi
}

usage() {
  cat <<EOF
Usage: $(basename "$0") [--baseline] [--fallback] <scenario-id>
       $(basename "$0") --continue <run-dir> "<next user turn>"

  <scenario-id>  An id from evals/evals.json, for example s1-clarify.
  --baseline     Same first turn without installing the skill and without
                 the invocation prefix.
  --fallback     Use the scenario's fallback fixture and turns (s8 only).
  --continue     Send one more user turn to the session saved in <run-dir>.

Raw output goes to \$EVALS_RAW_DIR (default \$TMPDIR/evals-raw).
EOF
}

# $3 names a function called as: <project> <run-dir> <turn> <prompt> <session-id or empty>.
# It must write <run-dir>/session_id. Its stdin is /dev/null because the CLIs
# read stdin, which here carries the list of turns.
run_scenario() {
  local harness="$1" prefix="$2" run_turn="$3" proj run n prompt sid
  if [ -n "$CONTINUE_DIR" ]; then
    run="$CONTINUE_DIR"; proj="$(cat "$run/project_dir")"; sid="$(cat "$run/session_id")"
    n=$(( $(ls "$run"/turn-*.prompt.txt 2>/dev/null | wc -l) + 1 ))
    "$run_turn" "$proj" "$run" "$n" "$CONTINUE_TEXT" "$sid" < /dev/null
    save_changes_since_commit "$proj" "$run/turn-$n.disk.txt"
    echo "turn $n done: $run" >&2
    return
  fi
  local name="$SCENARIO" fixture overlay
  [ "$BASELINE" = 1 ] && name="$name-baseline"
  [ "$FALLBACK" = 1 ] && name="$name-fallback"
  fixture="$(scenario_fixture "$SCENARIO" "$FALLBACK")" || exit 2
  overlay="$(scenario_value 's.uncommitted_overlay' "$SCENARIO")"
  run="$(new_run_dir "$harness" "$name")"
  proj="$(prepare_project "$fixture" "$harness" "$BASELINE" "$overlay")"
  echo "$proj" > "$run/project_dir"
  n=0 sid=""
  while IFS= read -r prompt; do
    n=$((n + 1))
    if [ "$n" = 1 ] && [ "$BASELINE" = 0 ]; then prompt="$prefix $prompt"; fi
    "$run_turn" "$proj" "$run" "$n" "$prompt" "$sid" < /dev/null
    sid="$(cat "$run/session_id" 2>/dev/null)"
    save_changes_since_commit "$proj" "$run/turn-$n.disk.txt"
  done < <(unconditional_turns "$SCENARIO" "$FALLBACK")
  echo "done: $run" >&2
}
