# Sourced by the run-*.sh scripts, not run directly. Requires bash, git and node.

unset CDPATH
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
  mkdir -p "$dir" || die "cannot create run directory: $dir"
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
  # Detached maintenance can leave a transient lock in the first read-only snapshot.
  git -C "$dir" -c user.name=eval -c user.email=eval@example.invalid -c commit.gpgsign=false \
    -c maintenance.auto=false "$@"
}

save_changes_since_commit() {
  local proj="$1" out="$2" f
  {
    echo "## git status"
    git -C "$proj" status --short --untracked-files=all
    echo "## HEAD"
    git -C "$proj" rev-parse HEAD
    echo "## staged"
    git -C "$proj" --no-pager diff --cached --no-ext-diff --no-textconv --full-index
    echo "## unstaged"
    git -C "$proj" --no-pager diff --no-ext-diff --no-textconv --full-index
    echo "## untracked files"
    git -C "$proj" ls-files -z --others --exclude-standard | while IFS= read -r -d '' f; do
      printf '### %q\n' "$f"
      if [ -L "$proj/$f" ]; then
        readlink "$proj/$f"
      elif [ -f "$proj/$f" ]; then
        cat "$proj/$f"
        echo
      fi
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
    const prompts = turns.filter((t, i) => {
      if (t.when) console.error("conditional turn " + (i + 1) + " not sent (" + t.when + "): " + t.text);
      return !t.when;
    });
    if (!prompts.length) { console.error("no unconditional turns, use --continue"); process.exit(2); }
    if (prompts.some(t => typeof t.text !== "string" || !t.text.trim() || t.text.includes("\0"))) {
      console.error("invalid prompt in " + id);
      process.exit(2);
    }
    for (const t of prompts) process.stdout.write(t.text + "\0");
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
    [ -s "$CONTINUE_DIR/session_id" ] || die "no session_id in $CONTINUE_DIR"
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

checked_turn() {
  local handler="$1" proj="$2" run="$3" n="$4" status=0
  "$handler" "$proj" "$run" "$n" "$5" "$6" < /dev/null || status=$?
  save_changes_since_commit "$proj" "$run/turn-$n.disk.txt"
  if [ "$status" -ne 0 ] || [ ! -s "$run/session_id" ] ||
     ! grep -q '[^[:space:]]' "$run/turn-$n.final.txt"; then
    printf 'runner status %s\n' "$status" > "$run/turn-$n.failed"
    printf 'Failed or incomplete turn %s in %s (status %s)\n' "$n" "$run" "$status" >&2
    return 1
  fi
}

# $3 names a function called as: <project> <run-dir> <turn> <prompt> <session-id or empty>.
# It must write <run-dir>/session_id. Its stdin is /dev/null because the CLIs
# read stdin, which here carries the list of turns.
run_scenario() {
  umask 077
  local harness="$1" prefix="$2" run_turn="$3" proj run n prompt sid
  if [ -n "$CONTINUE_DIR" ]; then
    run="$CONTINUE_DIR"; proj="$(cat "$run/project_dir")"; sid="$(cat "$run/session_id")"
    n=$(( $(ls "$run"/turn-*.prompt.txt 2>/dev/null | wc -l) + 1 ))
    checked_turn "$run_turn" "$proj" "$run" "$n" "$CONTINUE_TEXT" "$sid"
    echo "turn $n done: $run" >&2
    return
  fi
  local name="$SCENARIO" fixture overlay
  [ "$BASELINE" = 1 ] && name="$name-baseline"
  [ "$FALLBACK" = 1 ] && name="$name-fallback"
  fixture="$(scenario_fixture "$SCENARIO" "$FALLBACK")" || exit 2
  overlay="$(scenario_value 's.uncommitted_overlay' "$SCENARIO")"
  n=0 sid=""
  # A prompt may contain newlines. Keep NUL separators in the pipe, never in a shell variable.
  unconditional_turns "$SCENARIO" "$FALLBACK" | {
    while IFS= read -r -d '' prompt; do
      if [ "$n" = 0 ]; then
        run="$(new_run_dir "$harness" "$name")"
        proj="$(prepare_project "$fixture" "$harness" "$BASELINE" "$overlay")"
        echo "$proj" > "$run/project_dir"
        if [ "$BASELINE" = 0 ]; then prompt="$prefix $prompt"; fi
      fi
      n=$((n + 1))
      checked_turn "$run_turn" "$proj" "$run" "$n" "$prompt" "$sid"
      sid="$(cat "$run/session_id")"
    done
    if [ "$n" -gt 0 ]; then echo "done: $run" >&2; fi
  }
}
