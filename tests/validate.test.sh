#!/usr/bin/env bash
# Tests for scripts/validate.sh: the real skill must pass, and broken copies made
# under $TMPDIR must fail with a message that names the problem.
set -euo pipefail
# An exported CDPATH makes cd print the directory, which would corrupt $(cd ... && pwd).
unset CDPATH

REPO_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
VALIDATE="$REPO_ROOT/scripts/validate.sh"
SOURCE="$REPO_ROOT/skills/dev-orchestrator"

TESTS_RUN=0
TESTS_FAILED=0
CURRENT_TEST=""
CURRENT_FAILED=0
SANDBOX_ROOT=""
SKILL_COPY=""
OUTPUT=""
STATUS=0

cleanup() {
  if [ -n "$SANDBOX_ROOT" ]; then
    rm -rf -- "$SANDBOX_ROOT"
  fi
}

start_test() {
  CURRENT_TEST="$1"
  CURRENT_FAILED=0
  TESTS_RUN=$((TESTS_RUN + 1))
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

run_validate() {
  set +e
  OUTPUT="$(bash "$VALIDATE" "$@" 2>&1)"
  STATUS=$?
  set -e
}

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

make_skill_copy() {
  local dir_name="${1:-dev-orchestrator}"
  local case_dir="$SANDBOX_ROOT/case-$TESTS_RUN"
  mkdir -p -- "$case_dir"
  cp -R -- "$SOURCE" "$case_dir/$dir_name"
  SKILL_COPY="$case_dir/$dir_name"
}

# sed -i takes different arguments in GNU and BSD sed, so write a copy and move it back.
sed_in_place() {
  local file="$1"
  local script="$2"
  sed "$script" "$file" > "$file.edit"
  mv -- "$file.edit" "$file"
}

insert_line_after() {
  local file="$1"
  local number="$2"
  local text="$3"
  awk -v n="$number" -v text="$text" '{ print } NR == n { print text }' "$file" > "$file.edit"
  mv -- "$file.edit" "$file"
}

# Usage: insert_before_line FILE EXACT_LINE TEXT
insert_before_line() {
  local file="$1"
  local match="$2"
  local text="$3"
  awk -v match_line="$match" -v text="$text" '$0 == match_line { print text } { print }' "$file" > "$file.edit"
  mv -- "$file.edit" "$file"
}

# awk counts a final line that has no trailing newline; wc -l does not.
line_count() {
  awk 'END { print NR }' "$1"
}

expect_invalid() {
  local expected
  run_validate "$SKILL_COPY"
  assert_status 1
  for expected in "$@"; do
    assert_output_contains "$expected"
  done
}

test_real_skill_passes() {
  start_test "real skill passes (default path and explicit path)"
  run_validate
  assert_status 0
  assert_output_contains "passed all checks"
  run_validate "$SOURCE"
  assert_status 0
  finish_test
}

test_wrong_name() {
  start_test "name that differs from the directory fails"
  make_skill_copy
  sed_in_place "$SKILL_COPY/SKILL.md" 's/^name: dev-orchestrator$/name: other-skill/'
  expect_invalid "name 'other-skill' does not match the directory name 'dev-orchestrator'"
  finish_test
}

test_bad_name_format() {
  start_test "name with invalid characters fails"
  make_skill_copy Bad_Name
  sed_in_place "$SKILL_COPY/SKILL.md" 's/^name: dev-orchestrator$/name: Bad_Name/'
  expect_invalid "name 'Bad_Name' must match"
  finish_test
}

test_name_too_long() {
  local long_name="a123456789-123456789-123456789-123456789-123456789-123456789-1234"
  start_test "name longer than 64 characters fails"
  make_skill_copy "$long_name"
  sed_in_place "$SKILL_COPY/SKILL.md" "s/^name: dev-orchestrator\$/name: $long_name/"
  expect_invalid "name is 65 characters; the limit is 64"
  finish_test
}

test_missing_description() {
  start_test "missing description fails"
  make_skill_copy
  sed_in_place "$SKILL_COPY/SKILL.md" '/^description:/d'
  expect_invalid "description is missing"
  finish_test
}

test_multiline_description() {
  start_test "multi-line description fails"
  make_skill_copy
  sed_in_place "$SKILL_COPY/SKILL.md" 's/^description: .*/description: >/'
  insert_line_after "$SKILL_COPY/SKILL.md" 3 "  Folded text on the next line."
  expect_invalid "description must be a single line"
  finish_test
}

test_extra_frontmatter_key() {
  start_test "frontmatter key outside the standard fails"
  make_skill_copy
  insert_line_after "$SKILL_COPY/SKILL.md" 1 "version: 1.0.0"
  expect_invalid "frontmatter key 'version' is not allowed"
  finish_test
}

test_missing_frontmatter() {
  start_test "SKILL.md without frontmatter fails"
  make_skill_copy
  sed_in_place "$SKILL_COPY/SKILL.md" '1d'
  expect_invalid "does not start with YAML frontmatter"
  finish_test
}

test_body_too_long() {
  local i=0
  start_test "SKILL.md body of 500 lines or more fails"
  make_skill_copy
  while [ "$i" -lt 500 ]; do
    printf 'filler line\n' >> "$SKILL_COPY/SKILL.md"
    i=$((i + 1))
  done
  expect_invalid "it must be under 500"
  finish_test
}

# Usage: body_bytes FILE   (bytes after the closing --- line of the frontmatter)
body_bytes() {
  local end
  end="$(awk 'NR > 1 && /^---[[:space:]]*$/ { print NR; exit }' "$1")"
  tail -n "+$((end + 1))" "$1" | LC_ALL=C wc -c | tr -d '[:space:]'
}

# Usage: pad_body_to FILE BYTES
# Appends one line so the body is exactly BYTES bytes. The line is mostly the
# three-byte character ■, so a check that counted characters would see far fewer.
pad_body_to() {
  local file="$1"
  local target="$2"
  local need padding=""
  local i=0
  need=$((target - $(body_bytes "$file") - 1))
  if [ "$need" -lt 0 ]; then
    fail "SKILL.md body is already larger than $target bytes; cannot pad it"
    return 1
  fi
  while [ "$i" -lt $((need / 3)) ]; do
    padding="$padding■"
    i=$((i + 1))
  done
  i=0
  while [ "$i" -lt $((need % 3)) ]; do
    padding="${padding}x"
    i=$((i + 1))
  done
  printf '%s\n' "$padding" >> "$file"
  if [ "$(body_bytes "$file")" -ne "$target" ]; then
    fail "padding produced a body of $(body_bytes "$file") bytes, not $target"
    return 1
  fi
}

test_body_too_large() {
  start_test "SKILL.md body over 24000 bytes fails, counting bytes not characters"
  make_skill_copy
  if pad_body_to "$SKILL_COPY/SKILL.md" 24001; then
    expect_invalid "SKILL.md body is 24001 bytes; the limit is 24000"
    assert_output_lacks "it must be under 500"
  fi
  finish_test

  start_test "SKILL.md body of exactly 24000 bytes passes"
  make_skill_copy
  if pad_body_to "$SKILL_COPY/SKILL.md" 24000; then
    run_validate "$SKILL_COPY"
    assert_status 0
  fi
  finish_test
}

test_missing_referenced_file() {
  start_test "referenced file that does not exist fails"
  make_skill_copy
  rm -- "$SKILL_COPY/references/delegation.md"
  expect_invalid "SKILL.md mentions references/delegation.md, but that file does not exist"
  finish_test
}

test_unreferenced_file() {
  start_test "file under references/ that SKILL.md never mentions fails"
  make_skill_copy
  printf '# Extra\n' > "$SKILL_COPY/references/extra.md"
  expect_invalid "references/extra.md is not mentioned in SKILL.md"
  finish_test
}

test_missing_harness_section() {
  start_test "harness file without a required section fails"
  make_skill_copy
  sed_in_place "$SKILL_COPY/references/harness-codex.md" '/^## Task tracking$/d'
  expect_invalid "references/harness-codex.md is missing heading '## Task tracking'"
  finish_test
}

test_harness_order() {
  local file
  start_test "reordered headings fail"
  make_skill_copy
  file="$SKILL_COPY/references/harness-codex.md"
  sed_in_place "$file" 's/^## Invocation$/## Asking the user/;t
s/^## Asking the user$/## Invocation/'
  expect_invalid "once, in order"
  finish_test

  start_test "duplicate headings fail"
  make_skill_copy
  printf '\n## Invocation\n' >> "$SKILL_COPY/references/harness-codex.md"
  expect_invalid "once, in order"
  finish_test
}

test_missing_setup_file() {
  start_test "harness file without a matching setup file fails"
  make_skill_copy
  rm -- "$SKILL_COPY/references/setup-codex.md"
  expect_invalid "references/harness-codex.md has no matching references/setup-codex.md"
  finish_test

  start_test "setup file without a matching harness file fails"
  make_skill_copy
  cp -- "$SKILL_COPY/references/setup-codex.md" "$SKILL_COPY/references/setup-other.md"
  expect_invalid "references/setup-other.md has no matching references/harness-other.md"
  finish_test
}

test_setup_headings() {
  local file
  start_test "setup file without a required section fails"
  make_skill_copy
  sed_in_place "$SKILL_COPY/references/setup-claude-code.md" '/^## Instruction files$/d'
  expect_invalid "references/setup-claude-code.md is missing heading '## Instruction files'" \
    "references/setup-claude-code.md must have exactly the required headings once, in order"
  finish_test

  start_test "setup file with reordered headings fails"
  make_skill_copy
  file="$SKILL_COPY/references/setup-antigravity.md"
  sed_in_place "$file" 's/^## Configuration paths$/## Instruction files/;t
s/^## Instruction files$/## Configuration paths/'
  expect_invalid "references/setup-antigravity.md must have exactly the required headings once, in order"
  assert_output_lacks "is missing heading"
  finish_test
}

test_harness_keeps_setup_section() {
  start_test "harness file that still has a setup section fails"
  make_skill_copy
  insert_before_line "$SKILL_COPY/references/harness-claude-code.md" "## Not verified" \
    "## Configuration paths"
  expect_invalid "references/harness-claude-code.md must have exactly the required headings once, in order"
  assert_output_lacks "is missing heading"
  finish_test
}

test_missing_mode_name() {
  start_test "harness file that never names a mode fails"
  make_skill_copy
  sed_in_place "$SKILL_COPY/references/harness-antigravity.md" 's/Single Agent/Solo Agent/g'
  expect_invalid "references/harness-antigravity.md does not mention the mode 'Single Agent'"
  finish_test
}

test_full_process() {
  local file
  start_test "full process that names a reference path fails"
  make_skill_copy
  file="$SKILL_COPY/references/full-process.md"
  printf '\nRead references/delegation.md before dispatch.\n' >> "$file"
  expect_invalid "references/full-process.md line $(line_count "$file") names references/delegation.md"
  finish_test

  start_test "full process that names a reference file without its folder fails"
  make_skill_copy
  file="$SKILL_COPY/references/full-process.md"
  printf '\nApply quality.md during review.\n' >> "$file"
  expect_invalid "references/full-process.md line $(line_count "$file") names quality.md"
  finish_test

  start_test "full process may name SKILL.md and itself"
  make_skill_copy
  printf '\nSKILL.md sends small tasks past references/full-process.md.\n' \
    >> "$SKILL_COPY/references/full-process.md"
  run_validate "$SKILL_COPY"
  assert_status 0
  finish_test

  start_test "full process removed together with its mention fails"
  make_skill_copy
  rm -- "$SKILL_COPY/references/full-process.md"
  sed_in_place "$SKILL_COPY/SKILL.md" 's#references/full-process\.md#the full process#g'
  expect_invalid "references/full-process.md is missing and SKILL.md does not mention it" \
    "1 problem(s) found"
  finish_test
}

test_reports_every_failure() {
  start_test "all problems are reported, not just the first"
  make_skill_copy
  sed_in_place "$SKILL_COPY/SKILL.md" 's/^name: dev-orchestrator$/name: other-skill/'
  insert_line_after "$SKILL_COPY/SKILL.md" 1 "version: 1.0.0"
  printf '# Extra\n' > "$SKILL_COPY/references/extra.md"
  expect_invalid "does not match the directory name" \
    "frontmatter key 'version' is not allowed" \
    "references/extra.md is not mentioned" \
    "3 problem(s) found"
  finish_test
}

test_question_examples() {
  start_test "mode and improvement examples number the recommended choice first"
  local file
  for file in "$SOURCE/references/full-process.md" "$SOURCE/references/harness-codex.md"; do
    if ! awk '
      /^> [0-9]+[.] / {
        count++
        if ($2 != count "." || (index($0, "(Recommended)") > 0) != (count == 1)) bad = 1
      }
      END { exit (bad || count < 2 || count > 4) }
    ' "$file"; then
      fail "expected two to four numbered choices with one recommendation first in $file"
    fi
  done
  finish_test
}

test_stage_reminders() {
  start_test "each stage opens with its own ten-cell progress line"
  local stage=0 name bar cell line
  for name in Understand Clarify "Choose mode" Plan "Harness setup" Implement \
    "Verify and review" Improvements "Update instructions" Report; do
    stage=$((stage + 1))
    bar=""
    for ((cell=1; cell<=10; cell++)); do
      if [ "$cell" -le "$stage" ]; then bar+="■"; else bar+="□"; fi
    done
    line="$(awk -v heading="## $stage. " '
      index($0, heading) == 1 { found = 1; next }
      found && NF { print; exit }
    ' "$SOURCE/SKILL.md")"
    case "$line" in
      *"[$bar] $stage/10 $name"*) ;;
      *) fail "missing or incorrect progress reminder at stage $stage ($name)" ;;
    esac
  done
  finish_test
}

test_missing_directory() {
  start_test "missing skill directory is a usage error"
  run_validate "$SANDBOX_ROOT/does-not-exist"
  assert_status 2
  assert_output_contains "skill directory not found"
  finish_test
}

main() {
  SANDBOX_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/validate-test.XXXXXX")"
  trap cleanup EXIT

  test_real_skill_passes
  test_stage_reminders
  test_question_examples
  test_wrong_name
  test_bad_name_format
  test_name_too_long
  test_missing_description
  test_multiline_description
  test_extra_frontmatter_key
  test_missing_frontmatter
  test_body_too_long
  test_body_too_large
  test_missing_referenced_file
  test_unreferenced_file
  test_missing_harness_section
  test_harness_order
  test_missing_setup_file
  test_setup_headings
  test_harness_keeps_setup_section
  test_missing_mode_name
  test_full_process
  test_reports_every_failure
  test_missing_directory

  printf '\nvalidate tests: %s run, %s failed\n' "$TESTS_RUN" "$TESTS_FAILED"
  if [ "$TESTS_FAILED" -gt 0 ]; then
    exit 1
  fi
}

main "$@"
