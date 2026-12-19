#!/usr/bin/env bash
# Prepares a throwaway project for the manual Agent Team test in agent-team.md.
set -euo pipefail
source "$(dirname "$0")/../lib.sh"

fixture="${1:-notes-app}"
prepare_project "$fixture" claude 0
