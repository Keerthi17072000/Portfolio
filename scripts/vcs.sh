#!/usr/bin/env bash
# Version control through the host broker. When git is available in your container, plain git works too (commit, branch,
# and push/fetch through the console, which adds the project's token); this script covers the rest: get, pr, push approval, release.
# Usage: scripts/vcs.sh get [branch]                    (the repository's code into this project: first time, or a fast-forward pull)
#        scripts/vcs.sh status
#        scripts/vcs.sh diff [path | --commit <sha>]
#        scripts/vcs.sh log [n]
#        scripts/vcs.sh commit "<message>" [path ...]      (subject becomes "agent: <message>"; secrets are refused)
#        scripts/vcs.sh branch [name [--from <ref>] | --switch <name>]
#        scripts/vcs.sh revert <sha> [--parent N]           (new revert commit; history is never rewritten)
#        scripts/vcs.sh tag <vX.Y.Z> ["message"]
#        scripts/vcs.sh push [branch] [--tags]              (needs human approval unless the project allows it: prints VCS_PENDING)
#        scripts/vcs.sh release <vX.Y.Z> ["title"] ["notes"]   (same approval rule)
#        scripts/vcs.sh pr "<title>" [--body-file <file>] [--draft] [--branch <name>]   (pull request from the pushed branch into the default branch)
#        Any action takes --repo <name> for one of the project's other repositories; run inside a repository's folder, it is picked by itself.
# Prints VCS_OK, VCS_PENDING or VCS_FAILED. Exit 0 for OK and PENDING (do not retry a pending request).
# VCS_SCRIPT=3
set -uo pipefail
OP="${1:?usage: vcs.sh <get|status|diff|log|commit|branch|revert|tag|push|release|pr> ... [--repo <name>]}"; shift || true
# --repo <name> (anywhere after the action) selects another repository of the project; it is taken out before the action's own arguments
REPO=""; ARGS=(); while [[ $# -gt 0 ]]; do if [[ "$1" == "--repo" ]]; then REPO="${2:?--repo needs a name}"; shift 2; else ARGS+=("$1"); shift; fi; done
set -- "${ARGS[@]+"${ARGS[@]}"}"
# Build a JSON object from key/value pairs given as arguments.
j() { python3 -c 'import json,sys; print(json.dumps(dict(zip(sys.argv[1::2], sys.argv[2::2]))))' "$@"; }
case "$OP" in
  get) BODY=$(j branch "${1:-}") ;;
  status) BODY='{}' ;;
  diff) if [[ "${1:-}" == "--commit" ]]; then BODY=$(j commit "${2:-}"); elif [[ -n "${1:-}" ]]; then BODY=$(j path "$1"); else BODY='{}'; fi ;;
  log) BODY=$(j n "${1:-15}") ;;
  commit) MSG="${1:?commit message required}"; shift
    BODY=$(python3 -c 'import json,sys; print(json.dumps({"message": sys.argv[1], "paths": sys.argv[2:]}))' "$MSG" "$@") ;;
  branch) if [[ "${1:-}" == "--switch" ]]; then BODY=$(python3 -c 'import json,sys; print(json.dumps({"name": sys.argv[1], "create": False}))' "${2:?name}")
    elif [[ -n "${1:-}" && "${2:-}" == "--from" ]]; then BODY=$(j name "$1" from "${3:-}")
    elif [[ -n "${1:-}" ]]; then BODY=$(j name "$1"); else BODY='{}'; fi ;;
  revert) if [[ "${2:-}" == "--parent" ]]; then BODY=$(j commit "${1:?commit sha required}" mainline "${3:-1}"); else BODY=$(j commit "${1:?commit sha required}"); fi ;;
  tag) BODY=$(j name "${1:?tag required}" message "${2:-}") ;;
  push) BR=""; TAGS=false; for a in "$@"; do if [[ "$a" == "--tags" ]]; then TAGS=true; else BR="$a"; fi; done
    BODY=$(python3 -c 'import json,sys; print(json.dumps({"branch": sys.argv[1], "tags": sys.argv[2]=="true"}))' "$BR" "$TAGS") ;;
  release) BODY=$(j tag "${1:?tag required}" title "${2:-}" notes "${3:-}") ;;
  pr) TITLE="${1:?usage: vcs.sh pr \"<title>\" [--body-file <file>] [--draft] [--branch <name>]}"; shift; BF=""; DRAFT=false; PB=""
    while [[ $# -gt 0 ]]; do case "$1" in --body-file) BF="${2:?file}"; shift 2 ;; --draft) DRAFT=true; shift ;; --branch) PB="${2:?name}"; shift 2 ;; *) echo "unknown option: $1"; exit 2 ;; esac; done
    BODY=$(python3 -c 'import json,sys; b=open(sys.argv[2]).read() if sys.argv[2] else ""; print(json.dumps({"title": sys.argv[1], "body": b, "draft": sys.argv[3]=="true", "branch": sys.argv[4]}))' "$TITLE" "$BF" "$DRAFT" "$PB") || exit 1 ;;
  *) echo "unknown action: $OP"; exit 2 ;;
esac
# the repository and the folder this ran in go with every call (the console picks the repository from them)
BODY=$(python3 -c 'import json,sys; b=json.loads(sys.argv[1]); b.update({k: v for k, v in (("repo", sys.argv[2]), ("pwd", sys.argv[3])) if v}); print(json.dumps(b))' "$BODY" "$REPO" "$PWD")
OUT=$(curl -sS --max-time 300 -X POST "${BROKER_URL:?not running in the sandbox}/a/vcs-$OP" -H "Authorization: Bearer ${BROKER_TOKEN:-}" -H "X-AC-Run: ${AC_RUN_ID:-}" -H 'content-type: application/json' -d "$BODY" 2>&1)
echo "$OUT"
echo "$OUT" | grep -qE "^VCS_(OK|PENDING)" && exit 0 || exit 1
