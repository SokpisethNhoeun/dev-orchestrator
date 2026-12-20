#!/usr/bin/env bash
# Install, replace or remove the dev-orchestrator skill for Claude Code, Codex and Antigravity.
# Run with --help for usage. Works with bash 3.2+ (macOS) and needs no sudo.
set -euo pipefail
# An exported CDPATH makes cd print the directory, which would corrupt $(cd ... && pwd).
unset CDPATH

readonly SKILL_NAME="dev-orchestrator"
readonly DEFAULT_REPO="https://github.com/SokpisethNhoeun/dev-orchestrator"
readonly EXIT_USAGE=2

HARNESSES=""
HARNESS_FLAG_SEEN=0
ALL_FLAG_SEEN=0
SCOPE=""
PROJECT_DIR=""
PROJECT_DIR_SEEN=0
FORCE=0
DRY_RUN=0
UNINSTALL=0

# Parallel arrays, because bash 3.2 has no associative arrays.
TARGET_PATHS=()
TARGET_HARNESSES=()

SOURCE_DIR=""
LOCAL_VALIDATOR=""
TEMP_DIR=""
INSTALLED_HARNESSES=""
SKIPPED_COUNT=0
ERROR_COUNT=0

usage() {
  cat <<'EOF'
Usage: install.sh --harness NAME [options]
       install.sh --all [options]

Copies skills/dev-orchestrator/ into the skills folder of each selected harness.

Options:
  --harness NAME     claude, codex, antigravity or all. Repeat the option or
                     separate names with commas (--harness claude,codex).
  --all              Same as --harness all.
  --scope SCOPE      project (default) or user.
  --project-dir DIR  Project to install into (default: current directory).
                     Only valid with --scope project.
  --force            Replace an existing dev-orchestrator install.
  --dry-run          Print what would happen and change nothing.
  --uninstall        Remove the dev-orchestrator skill directory at the
                     selected targets. Nothing else is removed.
  -h, --help         Show this help.

Targets:
  Claude Code  project: <project>/.claude/skills/dev-orchestrator
               user:    ${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills/dev-orchestrator
  Codex        project: <project>/.agents/skills/dev-orchestrator
               user:    $HOME/.agents/skills/dev-orchestrator
  Antigravity  project: <project>/.agents/skills/dev-orchestrator
               user:    $HOME/.gemini/config/skills/dev-orchestrator

An existing install is skipped unless --force is given; the script then exits
with status 1 after handling the other targets (also in --dry-run).

When run outside a checkout (for example piped from curl), the skill is fetched
with git from $DEV_ORCHESTRATOR_REPO (default: the GitHub repository) at branch
or tag $DEV_ORCHESTRATOR_REF (default: the repository's default branch).

Exit status: 0 success, 1 a target was skipped or failed, 2 invalid usage.
EOF
}

die_usage() {
  printf 'install.sh: error: %s\n' "$1" >&2
  printf 'Run install.sh --help for usage.\n' >&2
  exit "$EXIT_USAGE"
}

die() {
  printf 'install.sh: error: %s\n' "$1" >&2
  exit 1
}

cleanup() {
  if [ -n "$TEMP_DIR" ] && [ -d "$TEMP_DIR" ]; then
    rm -rf -- "$TEMP_DIR"
  fi
}

# --- Argument parsing -------------------------------------------------------

list_contains() {
  case " $1 " in
    *" $2 "*) return 0 ;;
    *) return 1 ;;
  esac
}

add_harness() {
  if ! list_contains "$HARNESSES" "$1"; then
    HARNESSES="${HARNESSES:+$HARNESSES }$1"
  fi
}

add_harness_list() {
  local value="$1"
  local items=()
  local item

  if [ -z "$value" ]; then
    die_usage "--harness needs a value (claude, codex, antigravity or all)"
  fi
  IFS=',' read -r -a items <<< "$value"
  if [ "${#items[@]}" -eq 0 ]; then
    die_usage "empty harness name in '--harness $value'"
  fi
  for item in "${items[@]}"; do
    case "$item" in
      claude | codex | antigravity) add_harness "$item" ;;
      all)
        add_harness claude
        add_harness codex
        add_harness antigravity
        ;;
      "") die_usage "empty harness name in '--harness $value'" ;;
      *) die_usage "unknown harness '$item' (expected claude, codex, antigravity or all)" ;;
    esac
  done
}

set_scope() {
  case "$1" in
    project | user) ;;
    *) die_usage "unknown scope '$1' (expected project or user)" ;;
  esac
  if [ -n "$SCOPE" ]; then
    die_usage "--scope given more than once"
  fi
  SCOPE="$1"
}

set_project_dir() {
  if [ "$PROJECT_DIR_SEEN" -eq 1 ]; then
    die_usage "--project-dir given more than once"
  fi
  if [ -z "$1" ]; then
    die_usage "--project-dir needs a directory"
  fi
  PROJECT_DIR="$1"
  PROJECT_DIR_SEEN=1
}

require_value() {
  if [ "$2" -lt 2 ]; then
    die_usage "$1 needs a value"
  fi
}

parse_args() {
  while [ "$#" -gt 0 ]; do
    case "$1" in
      --harness)
        require_value "$1" "$#"
        add_harness_list "$2"
        HARNESS_FLAG_SEEN=1
        shift 2
        ;;
      --all)
        ALL_FLAG_SEEN=1
        shift
        ;;
      --scope)
        require_value "$1" "$#"
        set_scope "$2"
        shift 2
        ;;
      --project-dir)
        require_value "$1" "$#"
        set_project_dir "$2"
        shift 2
        ;;
      --force) FORCE=1; shift ;;
      --dry-run) DRY_RUN=1; shift ;;
      --uninstall) UNINSTALL=1; shift ;;
      -h | --help)
        usage
        exit 0
        ;;
      -*) die_usage "unknown option '$1'" ;;
      *) die_usage "unexpected argument '$1'" ;;
    esac
  done
}

check_flag_conflicts() {
  if [ "$ALL_FLAG_SEEN" -eq 1 ] && [ "$HARNESS_FLAG_SEEN" -eq 1 ]; then
    die_usage "--all cannot be combined with --harness"
  fi
  if [ "$ALL_FLAG_SEEN" -eq 1 ]; then
    add_harness_list all
  fi
  if [ -z "$HARNESSES" ]; then
    die_usage "no harness selected; use --harness claude|codex|antigravity|all or --all"
  fi
  if [ "$UNINSTALL" -eq 1 ] && [ "$FORCE" -eq 1 ]; then
    die_usage "--force cannot be combined with --uninstall"
  fi
  if [ -z "$SCOPE" ]; then
    SCOPE="project"
  fi
  if [ "$SCOPE" = "user" ] && [ "$PROJECT_DIR_SEEN" -eq 1 ]; then
    die_usage "--project-dir cannot be combined with --scope user"
  fi
}

check_locations() {
  if [ "$SCOPE" = "project" ]; then
    if [ -z "$PROJECT_DIR" ]; then
      PROJECT_DIR="."
    fi
    if [ ! -d "$PROJECT_DIR" ]; then
      die_usage "project directory does not exist: $PROJECT_DIR"
    fi
    PROJECT_DIR="$(cd -- "$PROJECT_DIR" && pwd)"
    return
  fi

  if [ -z "${HOME:-}" ] || [ ! -d "$HOME" ]; then
    die_usage "HOME is not set to an existing directory"
  fi
  if list_contains "$HARNESSES" claude; then
    case "${CLAUDE_CONFIG_DIR:-/}" in
      /*) ;;
      *) die_usage "CLAUDE_CONFIG_DIR must be an absolute path (got '$CLAUDE_CONFIG_DIR')" ;;
    esac
  fi
}

# --- Targets ----------------------------------------------------------------

claude_user_dir() {
  # Inference, not documented: the Claude Code docs say CLAUDE_CONFIG_DIR replaces
  # ~/.claude for settings, CLAUDE.md, rules and plugins, but do not mention skills.
  # We assume skills move with it, as the rest of the config directory does.
  local dir="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
  printf '%s\n' "${dir%/}"
}

target_path_for() {
  local harness="$1"
  if [ "$SCOPE" = "project" ]; then
    case "$harness" in
      claude) printf '%s\n' "$PROJECT_DIR/.claude/skills/$SKILL_NAME" ;;
      codex | antigravity) printf '%s\n' "$PROJECT_DIR/.agents/skills/$SKILL_NAME" ;;
    esac
    return
  fi
  case "$harness" in
    claude) printf '%s\n' "$(claude_user_dir)/skills/$SKILL_NAME" ;;
    codex) printf '%s\n' "$HOME/.agents/skills/$SKILL_NAME" ;;
    antigravity) printf '%s\n' "$HOME/.gemini/config/skills/$SKILL_NAME" ;;
  esac
}

# Codex and Antigravity share the project folder, which must be written once,
# so a path that is already listed gains the harness instead of a second entry.
add_target() {
  local harness="$1"
  local path="$2"
  local i=0
  while [ "$i" -lt "${#TARGET_PATHS[@]}" ]; do
    if [ "${TARGET_PATHS[$i]}" = "$path" ]; then
      TARGET_HARNESSES[i]="${TARGET_HARNESSES[$i]} $harness"
      return
    fi
    i=$((i + 1))
  done
  TARGET_PATHS+=("$path")
  TARGET_HARNESSES+=("$harness")
}

build_targets() {
  local harness
  for harness in claude codex antigravity; do
    if list_contains "$HARNESSES" "$harness"; then
      add_target "$harness" "$(target_path_for "$harness")"
    fi
  done
}

display_name() {
  case "$1" in
    claude) printf 'Claude Code' ;;
    codex) printf 'Codex' ;;
    antigravity) printf 'Antigravity' ;;
  esac
}

display_names() {
  local result=""
  local harness
  for harness in claude codex antigravity; do
    if list_contains "$1" "$harness"; then
      result="${result:+$result, }$(display_name "$harness")"
    fi
  done
  printf '%s' "$result"
}

# --- Skill source -----------------------------------------------------------

find_local_source() {
  local script_path="${BASH_SOURCE[0]:-}"
  local script_dir
  local candidate

  # Piped from curl, BASH_SOURCE is empty or a pipe such as /dev/fd/63.
  if [ -z "$script_path" ] || [ ! -f "$script_path" ]; then
    return 1
  fi
  script_dir="$(cd -- "$(dirname -- "$script_path")" && pwd)"
  candidate="$script_dir/../skills/$SKILL_NAME"
  if [ ! -f "$candidate/SKILL.md" ]; then
    return 1
  fi
  SOURCE_DIR="$(cd -- "$candidate" && pwd)"
  if [ -f "$script_dir/validate.sh" ]; then
    LOCAL_VALIDATOR="$script_dir/validate.sh"
  fi
}

fetch_source() {
  local repo="${DEV_ORCHESTRATOR_REPO:-$DEFAULT_REPO}"
  local ref="${DEV_ORCHESTRATOR_REF:-}"

  if ! command -v git >/dev/null 2>&1; then
    die "git is required to download the skill when install.sh runs outside a checkout. Install git, or clone $repo and run scripts/install.sh from it."
  fi

  TEMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/dev-orchestrator.XXXXXX")"
  printf 'Fetching %s%s ...\n' "$repo" "${ref:+ (ref $ref)}"
  if [ -n "$ref" ]; then
    if ! git clone --quiet --depth 1 --branch "$ref" "$repo" "$TEMP_DIR/repo"; then
      die "could not fetch $repo at ref $ref"
    fi
  else
    if ! git clone --quiet --depth 1 "$repo" "$TEMP_DIR/repo"; then
      die "could not fetch $repo"
    fi
  fi

  SOURCE_DIR="$TEMP_DIR/repo/skills/$SKILL_NAME"
  if [ ! -f "$SOURCE_DIR/SKILL.md" ]; then
    die "the fetched repository has no skills/$SKILL_NAME/SKILL.md"
  fi
}

resolve_source() {
  if find_local_source; then
    return
  fi
  if [ "$DRY_RUN" -eq 1 ]; then
    printf 'Would fetch the skill from %s\n' "${DEV_ORCHESTRATOR_REPO:-$DEFAULT_REPO}"
    return
  fi
  fetch_source
}

# --- Actions ----------------------------------------------------------------

report() {
  printf '%-26s %s  (%s)\n' "$1" "$2" "$(display_names "$3")"
}

# Check the destination before replacing or removing an installation.
assert_skill_path() {
  case "$1" in
    /*/"$SKILL_NAME") ;;
    *) die "refusing to modify unexpected path: $1" ;;
  esac
}

mark_installed() {
  local harness
  for harness in claude codex antigravity; do
    if list_contains "$1" "$harness"; then
      add_installed "$harness"
    fi
  done
}

add_installed() {
  if ! list_contains "$INSTALLED_HARNESSES" "$1"; then
    INSTALLED_HARNESSES="${INSTALLED_HARNESSES:+$INSTALLED_HARNESSES }$1"
  fi
}

recover_install() {
  local stage="$1" path="$2" installed="$3"
  if [ "$installed" = 0 ] && target_exists "$stage/previous"; then
    if target_exists "$path" || ! mv -- "$stage/previous" "$path"; then
      printf 'Restore failed. Previous installation retained at %s\n' "$stage/previous" >&2
      return 1
    fi
  fi
  rm -rf -- "$stage"
}

# Keep both renames on the destination filesystem. The subshell owns the
# recovery trap so the parent can still clean up a standalone download.
publish_skill() (
  local path="$1" replace="$2" parent stage ref installed=0
  parent="$(dirname -- "$path")" || exit 1
  mkdir -p -- "$parent" || exit 1
  stage="$(mktemp -d "$parent/.dev-orchestrator.XXXXXX")" || exit 1

  trap 'recover_install "$stage" "$path" "$installed"' EXIT
  trap 'exit 130' HUP INT TERM

  cp -R -- "$SOURCE_DIR" "$stage/new" || exit 1
  diff -r "$SOURCE_DIR" "$stage/new" >/dev/null || exit 1
  grep -qx "name: $SKILL_NAME" "$stage/new/SKILL.md" || exit 1
  for ref in full-process quality delegation harness-claude-code harness-codex harness-antigravity \
    setup-claude-code setup-codex setup-antigravity; do
    [ -s "$stage/new/references/$ref.md" ] || exit 1
  done
  while IFS= read -r ref; do
    [ -s "$stage/new/$ref" ] || exit 1
  done < <(grep -oE 'references/[A-Za-z0-9._-]+\.md' "$stage/new/SKILL.md" | sort -u)

  if target_exists "$path"; then
    [ "$replace" = 1 ] || exit 1
    mv -- "$path" "$stage/previous" || exit 1
  fi
  mv -- "$stage/new" "$path" || exit 1
  installed=1
)

target_exists() {
  [ -e "$1" ] || [ -L "$1" ]
}

install_target() {
  local path="$1"
  local harnesses="$2"

  assert_skill_path "$path"
  if target_exists "$path"; then
    if [ "$FORCE" -eq 0 ]; then
      if [ "$DRY_RUN" -eq 1 ]; then
        report "would skip (exists)" "$path" "$harnesses"
      else
        report "skipped (already exists)" "$path" "$harnesses"
      fi
      SKIPPED_COUNT=$((SKIPPED_COUNT + 1))
      return
    fi
    if [ "$DRY_RUN" -eq 1 ]; then
      report "would replace" "$path" "$harnesses"
      return
    fi
    if publish_skill "$path" 1; then
      report "replaced" "$path" "$harnesses"
      mark_installed "$harnesses"
    else
      report "failed to replace" "$path" "$harnesses"
      ERROR_COUNT=$((ERROR_COUNT + 1))
    fi
    return
  fi

  if [ "$DRY_RUN" -eq 1 ]; then
    report "would install" "$path" "$harnesses"
    return
  fi
  if publish_skill "$path" 0; then
    report "installed" "$path" "$harnesses"
    mark_installed "$harnesses"
  else
    report "failed to install" "$path" "$harnesses"
    ERROR_COUNT=$((ERROR_COUNT + 1))
  fi
}

uninstall_target() {
  local path="$1"
  local harnesses="$2"

  assert_skill_path "$path"
  if ! target_exists "$path"; then
    report "not installed" "$path" "$harnesses"
    return
  fi
  if [ "$DRY_RUN" -eq 1 ]; then
    report "would remove" "$path" "$harnesses"
    return
  fi
  if rm -rf -- "$path"; then
    report "removed" "$path" "$harnesses"
  else
    report "failed to remove" "$path" "$harnesses"
    ERROR_COUNT=$((ERROR_COUNT + 1))
  fi
}

process_targets() {
  local i=0
  while [ "$i" -lt "${#TARGET_PATHS[@]}" ]; do
    if [ "$UNINSTALL" -eq 1 ]; then
      uninstall_target "${TARGET_PATHS[$i]}" "${TARGET_HARNESSES[$i]}"
    else
      install_target "${TARGET_PATHS[$i]}" "${TARGET_HARNESSES[$i]}"
    fi
    i=$((i + 1))
  done
}

print_hint() {
  case "$1" in
    claude)
      printf '  Claude Code: /%s <task>\n' "$SKILL_NAME"
      ;;
    codex)
      # The dollar sign is passed as an argument so it is printed literally.
      printf '  Codex: %s%s <task>  (the /%s form is not available in the Codex CLI)\n' '$' "$SKILL_NAME" "$SKILL_NAME"
      ;;
    antigravity)
      printf '  Antigravity App and CLI: /%s <task>\n' "$SKILL_NAME"
      printf '  Antigravity IDE: name the skill in your prompt, e.g. "use the %s skill to <task>"\n' "$SKILL_NAME"
      ;;
  esac
}

print_hints() {
  local harness
  if [ -z "$INSTALLED_HARNESSES" ]; then
    return
  fi
  printf '\nHow to invoke:\n'
  for harness in claude codex antigravity; do
    if list_contains "$INSTALLED_HARNESSES" "$harness"; then
      print_hint "$harness"
    fi
  done
}

main() {
  parse_args "$@"
  check_flag_conflicts
  check_locations
  build_targets

  trap cleanup EXIT
  trap 'exit 130' INT TERM
  if [ "$UNINSTALL" -eq 0 ]; then
    resolve_source
    if [ -n "$LOCAL_VALIDATOR" ] && [ "$DRY_RUN" = 0 ]; then
      bash "$LOCAL_VALIDATOR" "$SOURCE_DIR" >/dev/null || die "invalid local skill"
    fi
  fi

  process_targets
  print_hints

  if [ "$SKIPPED_COUNT" -gt 0 ]; then
    printf '\n%s existing install(s) left untouched. Re-run with --force to replace them.\n' "$SKIPPED_COUNT" >&2
  fi
  if [ "$SKIPPED_COUNT" -gt 0 ] || [ "$ERROR_COUNT" -gt 0 ]; then
    exit 1
  fi
}

main "$@"
