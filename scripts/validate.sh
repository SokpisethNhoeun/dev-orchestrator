#!/usr/bin/env bash
# Check a skill directory against the Agent Skills format and this repository's conventions.
# Usage: scripts/validate.sh [SKILL_DIR]   (default: skills/dev-orchestrator next to this script)
set -euo pipefail
# An exported CDPATH makes cd print the directory, which would corrupt $(cd ... && pwd).
unset CDPATH

readonly ALLOWED_KEYS="name description license compatibility metadata allowed-tools"
readonly NAME_PATTERN='^[a-z0-9]+(-[a-z0-9]+)*$'
readonly MAX_NAME_LENGTH=64
readonly MAX_DESCRIPTION_LENGTH=1024
readonly BODY_LINE_LIMIT=500
# Antigravity truncates a preloaded skill body past this many bytes, so the last sections would be lost.
readonly BODY_BYTE_LIMIT=24000

# Plain arrays: readonly arrays are not portable to bash 3.2.
# A harness reference is read on every run; its setup guide only when configuration or
# instruction files change, so each kind has its own fixed headings.
HARNESS_HEADINGS=(
  "Invocation"
  "Asking the user"
  "Execution modes"
  "Task tracking"
  "Not verified"
)
SETUP_HEADINGS=(
  "Configuration paths"
  "Instruction files"
  "Not verified"
)
MODE_NAMES=("Agent Team" "Subagents" "Single Agent")

SKILL_DIR=""
SKILL_FILE=""
FRONTMATTER=""
FRONTMATTER_END=0
FAILURES=0

usage() {
  cat <<'EOF'
Usage: validate.sh [SKILL_DIR]

Validates SKILL_DIR (default: skills/dev-orchestrator in this repository).
Exit status: 0 valid, 1 problems found, 2 invalid usage.
EOF
}

fail() {
  FAILURES=$((FAILURES + 1))
  printf 'FAIL: %s\n' "$1" >&2
}

parse_args() {
  local script_dir
  if [ "$#" -gt 1 ]; then
    printf 'validate.sh: error: expected at most one argument\n' >&2
    exit 2
  fi
  case "${1:-}" in
    -h | --help)
      usage
      exit 0
      ;;
  esac

  if [ "$#" -eq 1 ]; then
    SKILL_DIR="$1"
  else
    script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
    SKILL_DIR="$script_dir/../skills/dev-orchestrator"
  fi
  if [ ! -d "$SKILL_DIR" ]; then
    printf 'validate.sh: error: skill directory not found: %s\n' "$SKILL_DIR" >&2
    exit 2
  fi
  SKILL_DIR="$(cd -- "$SKILL_DIR" && pwd)"
  SKILL_FILE="$SKILL_DIR/SKILL.md"
}

line_count() {
  # awk counts a final line that has no trailing newline; wc -l does not.
  awk 'END { print NR }' "$1"
}

read_frontmatter() {
  if [ "$(head -n 1 "$SKILL_FILE")" != "---" ]; then
    fail "SKILL.md does not start with YAML frontmatter (first line must be ---)"
    return 1
  fi
  FRONTMATTER_END="$(awk 'NR > 1 && /^---[[:space:]]*$/ { print NR; exit }' "$SKILL_FILE")"
  if [ -z "$FRONTMATTER_END" ]; then
    fail "SKILL.md frontmatter has no closing --- line"
    return 1
  fi
  FRONTMATTER="$(awk -v end="$FRONTMATTER_END" 'NR > 1 && NR < end' "$SKILL_FILE")"
}

frontmatter_value() {
  printf '%s\n' "$FRONTMATTER" | awk -v key="$1" '
    index($0, key ":") == 1 {
      sub(/^[^:]*:[[:space:]]*/, "")
      sub(/[[:space:]]+$/, "")
      print
      exit
    }'
}

frontmatter_has_key() {
  printf '%s\n' "$FRONTMATTER" | grep -q "^$1:"
}

frontmatter_value_is_multiline() {
  printf '%s\n' "$FRONTMATTER" | awk -v key="$1" '
    found { if ($0 ~ /^[[:space:]]+[^[:space:]]/) continued = 1; exit }
    index($0, key ":") == 1 { found = 1 }
    END { exit continued ? 0 : 1 }'
}

strip_quotes() {
  local value="$1"
  case "$value" in
    \"*\" | \'*\')
      value="${value#?}"
      value="${value%?}"
      ;;
  esac
  printf '%s' "$value"
}

check_keys() {
  local line
  local key
  local line_number=1

  while IFS= read -r line; do
    line_number=$((line_number + 1))
    case "$line" in
      "" | "#"* | [[:space:]]*) continue ;;
    esac
    key="${line%%:*}"
    if [ "$key" = "$line" ]; then
      fail "SKILL.md line $line_number: frontmatter line is not a 'key: value' pair: $line"
      continue
    fi
    case " $ALLOWED_KEYS " in
      *" $key "*) ;;
      *) fail "SKILL.md line $line_number: frontmatter key '$key' is not allowed (allowed: $ALLOWED_KEYS)" ;;
    esac
  done <<< "$FRONTMATTER"
}

check_name() {
  local name
  local dir_name="${SKILL_DIR##*/}"

  if ! frontmatter_has_key name; then
    fail "SKILL.md frontmatter: name is missing"
    return
  fi
  name="$(strip_quotes "$(frontmatter_value name)")"
  if [ "$name" != "$dir_name" ]; then
    fail "SKILL.md frontmatter: name '$name' does not match the directory name '$dir_name'"
  fi
  if [[ ! $name =~ $NAME_PATTERN ]]; then
    fail "SKILL.md frontmatter: name '$name' must match $NAME_PATTERN (lowercase letters, digits, single hyphens)"
  fi
  if [ "${#name}" -gt "$MAX_NAME_LENGTH" ]; then
    fail "SKILL.md frontmatter: name is ${#name} characters; the limit is $MAX_NAME_LENGTH"
  fi
}

check_description() {
  local raw
  local description

  if ! frontmatter_has_key description; then
    fail "SKILL.md frontmatter: description is missing"
    return
  fi
  raw="$(frontmatter_value description)"
  case "$raw" in
    "|"* | ">"*)
      fail "SKILL.md frontmatter: description must be a single line, not a YAML block scalar"
      return
      ;;
  esac
  if frontmatter_value_is_multiline description; then
    fail "SKILL.md frontmatter: description must be a single line"
    return
  fi
  description="$(strip_quotes "$raw")"
  if [ -z "$description" ]; then
    fail "SKILL.md frontmatter: description is empty"
  elif [ "${#description}" -gt "$MAX_DESCRIPTION_LENGTH" ]; then
    fail "SKILL.md frontmatter: description is ${#description} characters; the limit is $MAX_DESCRIPTION_LENGTH"
  fi
}

check_body_length() {
  local total
  local body
  total="$(line_count "$SKILL_FILE")"
  body=$((total - FRONTMATTER_END))
  if [ "$body" -ge "$BODY_LINE_LIMIT" ]; then
    fail "SKILL.md body has $body lines; it must be under $BODY_LINE_LIMIT"
  fi
}

# The body is everything after the closing --- line. wc -c counts bytes in every
# locale (wc -m would count characters); tr drops the padding BSD wc adds.
check_body_size() {
  local bytes
  bytes="$(tail -n "+$((FRONTMATTER_END + 1))" "$SKILL_FILE" | LC_ALL=C wc -c | tr -d '[:space:]')"
  if [ "$bytes" -gt "$BODY_BYTE_LIMIT" ]; then
    fail "SKILL.md body is $bytes bytes; the limit is $BODY_BYTE_LIMIT"
  fi
}

check_skill_file() {
  if [ ! -f "$SKILL_FILE" ]; then
    fail "SKILL.md not found in $SKILL_DIR"
    return
  fi
  if ! read_frontmatter; then
    return
  fi
  check_keys
  check_name
  check_description
  check_body_length
  check_body_size
}

skill_markdown_files() {
  if [ -f "$SKILL_FILE" ]; then
    printf '%s\n' "$SKILL_FILE"
  fi
  if [ -d "$SKILL_DIR/references" ]; then
    find "$SKILL_DIR/references" -type f -name '*.md' | sort
  fi
}

check_mentioned_references_exist() {
  local document
  local mention
  local label

  while IFS= read -r document; do
    if [ -z "$document" ]; then
      continue
    fi
    label="${document#"$SKILL_DIR"/}"
    while IFS= read -r mention; do
      if [ -n "$mention" ] && [ ! -f "$SKILL_DIR/$mention" ]; then
        fail "$label mentions $mention, but that file does not exist"
      fi
    done <<< "$({ grep -oE 'references/[A-Za-z0-9._/-]+\.md' "$document" || true; } | sort -u)"
  done <<< "$(skill_markdown_files)"
}

check_references_are_mentioned() {
  local file
  local relative

  if [ ! -d "$SKILL_DIR/references" ] || [ ! -f "$SKILL_FILE" ]; then
    return
  fi
  while IFS= read -r file; do
    if [ -z "$file" ]; then
      continue
    fi
    relative="${file#"$SKILL_DIR"/}"
    if ! grep -qF "$relative" "$SKILL_FILE"; then
      fail "$relative is not mentioned in SKILL.md"
    fi
  done <<< "$(find "$SKILL_DIR/references" -type f | sort)"
}

# Usage: check_headings FILE HEADING...
# The file must have exactly these second-level headings, each once, in this order.
check_headings() {
  local file="$1"
  local label="${file#"$SKILL_DIR"/}"
  local heading actual expected
  shift

  for heading in "$@"; do
    if ! grep -Eq "^##[[:space:]]+${heading}[[:space:]]*$" "$file"; then
      fail "$label is missing heading '## $heading'"
    fi
  done
  actual="$(awk '/^##[[:space:]]/ { sub(/^##[[:space:]]+/, ""); sub(/[[:space:]]+$/, ""); print }' "$file")"
  expected="$(printf '%s\n' "$@")"
  if [ "$actual" != "$expected" ]; then
    fail "$label must have exactly the required headings once, in order"
  fi
}

# Every harness reference needs a setup guide and the reverse, because SKILL.md
# sends the agent to both for the same harness.
check_harness_files() {
  local file name
  local found=0

  for file in "$SKILL_DIR"/references/harness-*.md; do
    if [ ! -f "$file" ]; then
      continue
    fi
    found=1
    check_headings "$file" "${HARNESS_HEADINGS[@]}"
    name="${file##*/harness-}"
    if [ ! -f "$SKILL_DIR/references/setup-$name" ]; then
      fail "references/harness-$name has no matching references/setup-$name"
    fi
  done
  if [ "$found" -eq 0 ]; then
    fail "no references/harness-*.md files found"
  fi

  for file in "$SKILL_DIR"/references/setup-*.md; do
    if [ ! -f "$file" ]; then
      continue
    fi
    check_headings "$file" "${SETUP_HEADINGS[@]}"
    name="${file##*/setup-}"
    if [ ! -f "$SKILL_DIR/references/harness-$name" ]; then
      fail "references/setup-$name has no matching references/harness-$name"
    fi
  done
}

# SKILL.md sends every task that is not small to references/full-process.md. While
# either the file or its mention exists, the two checks above tie them together, so
# only losing both needs a check here. The file must not send the agent on to
# another reference file: SKILL.md names each one and says when to read it, and a
# chain of reads is easy to cut short. A path under references/ or the bare name
# of an existing reference file both count.
check_full_process() {
  local relative="references/full-process.md"
  local file="$SKILL_DIR/$relative"
  local match line name base

  if [ ! -f "$SKILL_FILE" ]; then
    return
  fi
  if [ ! -f "$file" ]; then
    if ! grep -qF "$relative" "$SKILL_FILE"; then
      fail "$relative is missing and SKILL.md does not mention it; every task that is not small reads it"
    fi
    return
  fi
  while IFS= read -r match; do
    if [ -z "$match" ]; then
      continue
    fi
    line="${match%%:*}"
    name="${match#*:}"
    base="${name#references/}"
    if [ "$base" = "full-process.md" ]; then
      continue
    fi
    if [ "$name" != "$base" ] || [ -f "$SKILL_DIR/references/$base" ]; then
      fail "$relative line $line names $name; only SKILL.md may send the agent to a reference file"
    fi
  done <<< "$({ grep -noE '(references/[A-Za-z0-9._/-]+|[A-Za-z0-9._-]+)\.md' "$file" || true; })"
}

check_mode_names() {
  local file
  local mode

  for file in "$SKILL_FILE" "$SKILL_DIR"/references/harness-*.md; do
    if [ ! -f "$file" ]; then
      continue
    fi
    for mode in "${MODE_NAMES[@]}"; do
      if ! grep -qF "$mode" "$file"; then
        fail "${file#"$SKILL_DIR"/} does not mention the mode '$mode'"
      fi
    done
  done
}

main() {
  parse_args "$@"
  check_skill_file
  check_mentioned_references_exist
  check_references_are_mentioned
  check_harness_files
  check_full_process
  check_mode_names

  if [ "$FAILURES" -gt 0 ]; then
    printf '%s problem(s) found in %s\n' "$FAILURES" "$SKILL_DIR" >&2
    exit 1
  fi
  printf 'OK: %s passed all checks\n' "$SKILL_DIR"
}

main "$@"
