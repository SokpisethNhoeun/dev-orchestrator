#!/usr/bin/env bash
# Tests for scripts/install.sh. Every run gets its own throwaway project, HOME and
# CLAUDE_CONFIG_DIR under $TMPDIR, so no real configuration is read or written.
set -euo pipefail
# An exported CDPATH makes cd print the directory, which would corrupt $(cd ... && pwd).
unset CDPATH

REPO_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
INSTALL="$REPO_ROOT/scripts/install.sh"
SOURCE="$REPO_ROOT/skills/dev-orchestrator"
SKILL="dev-orchestrator"

TESTS_RUN=0
TESTS_FAILED=0
CURRENT_TEST=""
CURRENT_FAILED=0
SANDBOX_ROOT=""
SANDBOX=""
PROJECT=""
FAKE_HOME=""
RUN_DIR=""
CLAUDE_DIR_FOR_RUN=""
OUTPUT=""
STATUS=0

cleanup() {
  if [ -n "$SANDBOX_ROOT" ]; then
    rm -rf -- "$SANDBOX_ROOT"
  fi
}

# --- Test bookkeeping -------------------------------------------------------

start_test() {
  CURRENT_TEST="$1"
  CURRENT_FAILED=0
  TESTS_RUN=$((TESTS_RUN + 1))
  SANDBOX="$SANDBOX_ROOT/test-$TESTS_RUN"
  PROJECT="$SANDBOX/project"
  FAKE_HOME="$SANDBOX/home"
  RUN_DIR="$PROJECT"
  CLAUDE_DIR_FOR_RUN=""
  mkdir -p -- "$PROJECT" "$FAKE_HOME"
}

finish_test() {
  if [ "$CURRENT_FAILED" -eq 0 ]; then
    printf 'ok     %s\n' "$CURRENT_TEST"
  else
    printf 'FAILED %s\n' "$CURRENT_TEST"
    TESTS_FAILED=$((TESTS_FAILED + 1))
  fi
}

fail() {
  CURRENT_FAILED=1
  printf '  [%s] %s\n' "$CURRENT_TEST" "$1" >&2
}

print_failure_detail() {
  local line
  while IFS= read -r line; do
    printf '      | %s\n' "$line" >&2
  done <<< "$1"
}

show_output() {
  print_failure_detail "$OUTPUT"
}

# CLAUDE_CONFIG_DIR is always replaced or unset so the developer's real value never leaks in.
run_install() {
  set +e
  if [ -n "$CLAUDE_DIR_FOR_RUN" ]; then
    OUTPUT="$(cd -- "$RUN_DIR" && env HOME="$FAKE_HOME" CLAUDE_CONFIG_DIR="$CLAUDE_DIR_FOR_RUN" bash "$INSTALL" "$@" 2>&1)"
  else
    OUTPUT="$(cd -- "$RUN_DIR" && env -u CLAUDE_CONFIG_DIR HOME="$FAKE_HOME" bash "$INSTALL" "$@" 2>&1)"
  fi
  STATUS=$?
  set -e
}

# --- Assertions -------------------------------------------------------------

assert_status() {
  if [ "$STATUS" -ne "$1" ]; then
    fail "expected exit status $1, got $STATUS"
    show_output
  fi
}

assert_output_contains() {
  if ! printf '%s\n' "$OUTPUT" | grep -qF -- "$1"; then
    fail "output does not contain: $1"
    show_output
  fi
}

assert_output_lacks() {
  if printf '%s\n' "$OUTPUT" | grep -qF -- "$1"; then
    fail "output unexpectedly contains: $1"
    show_output
  fi
}

assert_output_count() {
  local count
  count="$(printf '%s\n' "$OUTPUT" | grep -cF -- "$1" || true)"
  if [ "$count" -ne "$2" ]; then
    fail "expected '$1' $2 time(s) in output, found $count"
    show_output
  fi
}

assert_same_as_source() {
  local diff_output
  if [ ! -d "$1" ]; then
    fail "not installed: $1"
    return
  fi
  if ! diff_output="$(diff -r "$SOURCE" "$1" 2>&1)"; then
    fail "installed copy differs from source: $1"
    print_failure_detail "$diff_output"
  fi
}

assert_exists() {
  if [ ! -e "$1" ]; then
    fail "expected to exist: $1"
  fi
}

assert_missing() {
  if [ -e "$1" ]; then
    fail "expected not to exist: $1"
  fi
}

assert_empty_dir() {
  local entries
  entries="$(find "$1" -mindepth 1 -maxdepth 1)"
  if [ -n "$entries" ]; then
    fail "expected empty directory: $1"
    print_failure_detail "$entries"
  fi
}

assert_skill_count() {
  local count
  count="$(find "$1" -name SKILL.md | wc -l | tr -d ' ')"
  if [ "$count" -ne "$2" ]; then
    fail "expected $2 SKILL.md file(s) under $1, found $count"
  fi
}

make_existing_install() {
  mkdir -p -- "$1"
  printf 'old\n' > "$1/marker.txt"
}

# --- Project scope ----------------------------------------------------------

test_project_claude() {
  start_test "project scope: claude"
  run_install --harness claude
  assert_status 0
  assert_same_as_source "$PROJECT/.claude/skills/$SKILL"
  assert_missing "$PROJECT/.agents"
  assert_empty_dir "$FAKE_HOME"
  assert_output_contains "installed"
  assert_output_contains "$PROJECT/.claude/skills/$SKILL"
  assert_output_contains "Claude Code: /dev-orchestrator <task>"
  finish_test
}

test_project_codex() {
  start_test "project scope: codex"
  run_install --harness codex
  assert_status 0
  assert_same_as_source "$PROJECT/.agents/skills/$SKILL"
  assert_missing "$PROJECT/.claude"
  assert_empty_dir "$FAKE_HOME"
  assert_output_contains "Codex: \$dev-orchestrator <task>"
  assert_output_lacks "Claude Code:"
  finish_test
}

test_project_antigravity() {
  start_test "project scope: antigravity"
  run_install --harness antigravity
  assert_status 0
  assert_same_as_source "$PROJECT/.agents/skills/$SKILL"
  assert_missing "$PROJECT/.claude"
  assert_empty_dir "$FAKE_HOME"
  assert_output_contains "Antigravity App and CLI: /dev-orchestrator <task>"
  assert_output_contains "Antigravity IDE: name the skill in your prompt"
  finish_test
}

test_project_dir_option() {
  start_test "project scope: --project-dir from another directory"
  RUN_DIR="$SANDBOX"
  run_install --harness claude --project-dir "$PROJECT"
  assert_status 0
  assert_same_as_source "$PROJECT/.claude/skills/$SKILL"
  assert_missing "$SANDBOX/.claude"
  finish_test
}

test_project_all() {
  start_test "project scope: all writes .claude/skills and .agents/skills once each"
  run_install --harness all
  assert_status 0
  assert_same_as_source "$PROJECT/.claude/skills/$SKILL"
  assert_same_as_source "$PROJECT/.agents/skills/$SKILL"
  assert_skill_count "$PROJECT" 2
  assert_output_count "$PROJECT/.claude/skills/$SKILL" 1
  assert_output_count "$PROJECT/.agents/skills/$SKILL" 1
  assert_output_contains "(Codex, Antigravity)"
  assert_empty_dir "$FAKE_HOME"
  finish_test
}

test_project_all_flag_and_lists() {
  start_test "project scope: --all, comma lists and repeated --harness"
  run_install --all
  assert_status 0
  assert_skill_count "$PROJECT" 2

  rm -rf -- "$PROJECT/.claude" "$PROJECT/.agents"
  run_install --harness codex,antigravity
  assert_status 0
  assert_output_count "$PROJECT/.agents/skills/$SKILL" 1
  assert_skill_count "$PROJECT" 1

  rm -rf -- "$PROJECT/.agents"
  run_install --harness antigravity --harness codex --harness codex
  assert_status 0
  assert_output_count "$PROJECT/.agents/skills/$SKILL" 1
  assert_same_as_source "$PROJECT/.agents/skills/$SKILL"
  finish_test
}

# --- User scope -------------------------------------------------------------

test_user_claude_default() {
  start_test "user scope: claude without CLAUDE_CONFIG_DIR"
  run_install --harness claude --scope user
  assert_status 0
  assert_same_as_source "$FAKE_HOME/.claude/skills/$SKILL"
  assert_empty_dir "$PROJECT"
  finish_test
}

test_user_claude_config_dir() {
  start_test "user scope: claude with CLAUDE_CONFIG_DIR"
  CLAUDE_DIR_FOR_RUN="$SANDBOX/claude-config"
  run_install --harness claude --scope user
  assert_status 0
  assert_same_as_source "$SANDBOX/claude-config/skills/$SKILL"
  assert_missing "$FAKE_HOME/.claude"
  assert_empty_dir "$PROJECT"
  finish_test
}

test_user_codex() {
  start_test "user scope: codex"
  run_install --harness codex --scope user
  assert_status 0
  assert_same_as_source "$FAKE_HOME/.agents/skills/$SKILL"
  assert_missing "$FAKE_HOME/.gemini"
  assert_empty_dir "$PROJECT"
  finish_test
}

test_user_antigravity() {
  start_test "user scope: antigravity"
  run_install --harness antigravity --scope user
  assert_status 0
  assert_same_as_source "$FAKE_HOME/.gemini/config/skills/$SKILL"
  assert_missing "$FAKE_HOME/.agents"
  assert_empty_dir "$PROJECT"
  finish_test
}

# --- Existing installs ------------------------------------------------------

test_existing_is_skipped() {
  local target
  start_test "existing install is skipped without --force"
  target="$PROJECT/.claude/skills/$SKILL"
  make_existing_install "$target"
  run_install --harness claude,codex
  assert_status 1
  assert_output_contains "skipped (already exists)"
  assert_output_contains "--force"
  assert_exists "$target/marker.txt"
  assert_missing "$target/SKILL.md"
  # The other target is still processed.
  assert_same_as_source "$PROJECT/.agents/skills/$SKILL"
  finish_test
}

test_force_replaces() {
  local target
  start_test "--force replaces an existing install"
  target="$PROJECT/.claude/skills/$SKILL"
  make_existing_install "$target"
  mkdir -p -- "$PROJECT/.claude/skills/other-skill"
  run_install --harness claude --force
  assert_status 0
  assert_output_contains "replaced"
  assert_missing "$target/marker.txt"
  assert_same_as_source "$target"
  assert_exists "$PROJECT/.claude/skills/other-skill"
  finish_test
}

# --- Dry run ----------------------------------------------------------------

test_dry_run_changes_nothing() {
  local target
  start_test "--dry-run changes nothing"
  target="$PROJECT/.claude/skills/$SKILL"
  run_install --all --dry-run
  assert_status 0
  assert_output_contains "would install"
  assert_empty_dir "$PROJECT"
  assert_empty_dir "$FAKE_HOME"

  run_install --all --scope user --dry-run
  assert_status 0
  assert_empty_dir "$PROJECT"
  assert_empty_dir "$FAKE_HOME"

  make_existing_install "$target"
  run_install --harness claude --force --dry-run
  assert_status 0
  assert_output_contains "would replace"
  assert_exists "$target/marker.txt"
  assert_missing "$target/SKILL.md"

  run_install --harness claude --uninstall --dry-run
  assert_status 0
  assert_output_contains "would remove"
  assert_exists "$target/marker.txt"
  finish_test
}

# --- Uninstall --------------------------------------------------------------

test_uninstall() {
  local sibling
  start_test "--uninstall removes only the skill directory"
  sibling="$PROJECT/.claude/skills/other-skill"
  run_install --harness claude,codex
  assert_status 0
  mkdir -p -- "$sibling"
  printf 'keep\n' > "$sibling/SKILL.md"

  run_install --harness claude --uninstall
  assert_status 0
  assert_output_contains "removed"
  assert_missing "$PROJECT/.claude/skills/$SKILL"
  assert_exists "$sibling/SKILL.md"
  assert_exists "$PROJECT/.claude/skills"
  # Codex was not selected, so its copy stays.
  assert_same_as_source "$PROJECT/.agents/skills/$SKILL"

  run_install --harness claude --uninstall
  assert_status 0
  assert_output_contains "not installed"
  finish_test
}

test_uninstall_user_scope() {
  start_test "--uninstall at user scope"
  CLAUDE_DIR_FOR_RUN="$SANDBOX/claude-config"
  run_install --all --scope user
  assert_status 0
  run_install --all --scope user --uninstall
  assert_status 0
  assert_missing "$SANDBOX/claude-config/skills/$SKILL"
  assert_missing "$FAKE_HOME/.agents/skills/$SKILL"
  assert_missing "$FAKE_HOME/.gemini/config/skills/$SKILL"
  assert_exists "$FAKE_HOME/.gemini/config/skills"
  finish_test
}

# --- Bad arguments ----------------------------------------------------------

expect_usage_error() {
  local expected="$1"
  shift
  run_install "$@"
  assert_status 2
  assert_output_contains "$expected"
  assert_empty_dir "$PROJECT"
  assert_empty_dir "$FAKE_HOME"
}

test_bad_arguments() {
  start_test "bad arguments fail cleanly and change nothing"
  expect_usage_error "no harness selected"
  expect_usage_error "unknown harness 'vim'" --harness vim
  expect_usage_error "unknown harness 'vim'" --harness claude,vim
  expect_usage_error "empty harness name" --harness ,claude
  expect_usage_error "--harness needs a value" --harness
  expect_usage_error "unknown scope 'global'" --harness claude --scope global
  expect_usage_error "--scope given more than once" --harness claude --scope user --scope project
  expect_usage_error "project directory does not exist" --harness claude --project-dir "$SANDBOX/missing"
  expect_usage_error "--force cannot be combined with --uninstall" --harness claude --uninstall --force
  expect_usage_error "--all cannot be combined with --harness" --all --harness claude
  expect_usage_error "--project-dir cannot be combined with --scope user" --harness claude --scope user --project-dir "$PROJECT"
  expect_usage_error "unknown option '--bogus'" --harness claude --bogus
  expect_usage_error "unexpected argument 'extra'" --harness claude extra

  CLAUDE_DIR_FOR_RUN="relative/dir"
  expect_usage_error "CLAUDE_CONFIG_DIR must be an absolute path" --harness claude --scope user
  CLAUDE_DIR_FOR_RUN=""

  run_install --help
  assert_status 0
  assert_output_contains "Usage: install.sh"
  finish_test
}

test_failed_upgrade() {
  local target bin
  start_test "failed $1 preserves prior install and cleans up staging"
  target="$PROJECT/.agents/skills/$SKILL"
  bin="$SANDBOX/bin"
  mkdir -p "$bin" "$target"
  printf 'original\n' > "$target/marker"
  case "$1" in
    copy) printf '#!/bin/sh\nexit 1\n' > "$bin/cp" ;;
    validation)
      cat > "$bin/cp" <<'EOF'
#!/bin/sh
/bin/cp "$@" || exit 1
rm "$4/references/quality.md"
EOF
      ;;
    "setup check")
      # Drop a setup guide and its mention in SKILL.md, and hide the difference
      # from the copy check, so only the installer's fixed list of required
      # references can notice that the guide is missing.
      cat > "$bin/cp" <<'EOF'
#!/bin/sh
/bin/cp "$@" || exit 1
rm "$4/references/setup-codex.md"
sed 's#references/setup-codex\.md#the Codex setup guide#g' "$4/SKILL.md" > "$4/SKILL.md.edit"
/bin/mv "$4/SKILL.md.edit" "$4/SKILL.md"
EOF
      printf '#!/bin/sh\nexit 0\n' > "$bin/diff"
      ;;
    "full process check")
      # The same for the full process, which every task that is not small reads.
      cat > "$bin/cp" <<'EOF'
#!/bin/sh
/bin/cp "$@" || exit 1
rm "$4/references/full-process.md"
sed 's#references/full-process\.md#the full process#g' "$4/SKILL.md" > "$4/SKILL.md.edit"
/bin/mv "$4/SKILL.md.edit" "$4/SKILL.md"
EOF
      printf '#!/bin/sh\nexit 0\n' > "$bin/diff"
      ;;
    publish|restore)
      cat > "$bin/mv" <<'EOF'
#!/bin/sh
case "$2" in
  */new) exit 1 ;;
  */previous) [ "$FAIL_RESTORE" != 1 ] || exit 1 ;;
esac
exec /bin/mv "$@"
EOF
      ;;
  esac
  chmod +x "$bin"/*
  if [ "$1" = restore ]; then
    FAIL_RESTORE=1 PATH="$bin:$PATH" run_install --harness codex --force
    assert_status 1
    assert_output_contains "Previous installation retained at"
    if ! find "$PROJECT" -name marker -exec grep -x original {} \; | grep -q original; then
      fail "recovery copy missing"
    fi
  else
    PATH="$bin:$PATH" run_install --harness codex --force
    assert_status 1
    if ! grep -qx original "$target/marker"; then fail "original lost"; fi
    if [ -n "$(find "$PROJECT" -name '.dev-orchestrator.*')" ]; then fail "staging leaked"; fi
  fi
  finish_test
}

# --- Running outside a checkout ---------------------------------------------

test_standalone_fetch_failure() {
  local standalone
  local temp
  start_test "outside a checkout: fetch failure is reported and cleaned up"
  standalone="$SANDBOX/standalone"
  temp="$SANDBOX/tmp"
  mkdir -p -- "$standalone" "$temp"
  cp -- "$INSTALL" "$standalone/install.sh"

  set +e
  OUTPUT="$(cd -- "$PROJECT" && env -u CLAUDE_CONFIG_DIR HOME="$FAKE_HOME" TMPDIR="$temp" \
    DEV_ORCHESTRATOR_REPO="$SANDBOX/no-such-repo" bash "$standalone/install.sh" --harness claude 2>&1)"
  STATUS=$?
  set -e

  assert_status 1
  if command -v git >/dev/null 2>&1; then
    assert_output_contains "could not fetch $SANDBOX/no-such-repo"
  else
    assert_output_contains "git is required"
  fi
  assert_empty_dir "$PROJECT"
  assert_empty_dir "$temp"
  finish_test
}

test_standalone_dry_run_does_not_fetch() {
  local standalone
  start_test "outside a checkout: --dry-run does not fetch"
  standalone="$SANDBOX/standalone"
  mkdir -p -- "$standalone"
  cp -- "$INSTALL" "$standalone/install.sh"

  set +e
  OUTPUT="$(cd -- "$PROJECT" && env -u CLAUDE_CONFIG_DIR HOME="$FAKE_HOME" \
    DEV_ORCHESTRATOR_REPO="$SANDBOX/no-such-repo" bash "$standalone/install.sh" --harness claude --dry-run 2>&1)"
  STATUS=$?
  set -e

  assert_status 0
  assert_output_contains "Would fetch the skill from $SANDBOX/no-such-repo"
  assert_output_contains "would install"
  assert_empty_dir "$PROJECT"
  finish_test
}

main() {
  SANDBOX_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/install-test.XXXXXX")"
  trap cleanup EXIT

  test_project_claude
  test_project_codex
  test_project_antigravity
  test_project_dir_option
  test_project_all
  test_project_all_flag_and_lists
  test_user_claude_default
  test_user_claude_config_dir
  test_user_codex
  test_user_antigravity
  test_existing_is_skipped
  test_force_replaces
  test_failed_upgrade copy
  test_failed_upgrade validation
  test_failed_upgrade "setup check"
  test_failed_upgrade "full process check"
  test_failed_upgrade publish
  test_failed_upgrade restore
  test_dry_run_changes_nothing
  test_uninstall
  test_uninstall_user_scope
  test_bad_arguments
  test_standalone_fetch_failure
  test_standalone_dry_run_does_not_fetch

  printf '\ninstall tests: %s run, %s failed\n' "$TESTS_RUN" "$TESTS_FAILED"
  if [ "$TESTS_FAILED" -gt 0 ]; then
    exit 1
  fi
}

main "$@"
