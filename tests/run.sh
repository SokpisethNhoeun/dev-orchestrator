#!/usr/bin/env bash
# Runs every test suite and prints a pass/fail summary. Exits 1 if any suite fails.
set -euo pipefail
# An exported CDPATH makes cd print the directory, which would corrupt $(cd ... && pwd).
unset CDPATH

TESTS_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
SUITES=("install.test.sh" "validate.test.sh" "comparison.test.mjs" "workflow.test.mjs" "outcome.test.mjs")

main() {
  local suite
  local -a runner
  local passed=0
  local failed=0
  local failed_names=""

  for suite in "${SUITES[@]}"; do
    printf '== %s\n' "$suite"
    case "$suite" in
      *.mjs) runner=(node --test) ;;
      *) runner=(bash) ;;
    esac
    if "${runner[@]}" "$TESTS_DIR/$suite"; then
      passed=$((passed + 1))
    else
      failed=$((failed + 1))
      failed_names="$failed_names $suite"
    fi
    printf '\n'
  done

  printf 'Summary: %s suite(s) passed, %s failed\n' "$passed" "$failed"
  if [ "$failed" -gt 0 ]; then
    printf 'Failed:%s\n' "$failed_names"
    exit 1
  fi
}

main "$@"
