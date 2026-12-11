#!/usr/bin/env bash

set -euo pipefail

REPO="${CODEWASH_REPO:?définir CODEWASH_REPO=compte/repo}"
OWNER="${REPO%%/*}"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DEBT_FILE="$ROOT_DIR/docs/DEBT.md"

usage() {
    echo "Usage: $0 <project-number> [--create]"
    echo ""
    echo "Reads every debt item (A-xx, B-xx) in docs/DEBT.md and creates one GitHub issue per item,"
    echo "added to the GitHub Project <project-number>. Items that already have an issue are skipped."
    echo "Without --create, it only shows what it would do."
}

trim() {
    echo "$1" | sed 's/^ *//; s/ *$//'
}

priority_label() {
    if [ "$1" -ge 9 ]; then
        echo "priorité haute"
    elif [ "$1" -ge 6 ]; then
        echo "priorité moyenne"
    else
        echo "priorité basse"
    fi
}

if [ $# -lt 1 ] || [ $# -gt 2 ]; then
    usage >&2
    exit 1
fi

PROJECT="$1"
CREATE=false
if [ $# -eq 2 ]; then
    if [ "$2" != "--create" ]; then
        usage >&2
        exit 1
    fi
    CREATE=true
fi

if ! command -v gh > /dev/null; then
    echo "Error: gh is not installed." >&2
    exit 1
fi

if [ "$CREATE" = true ]; then
    gh label create "dette" --repo "$REPO" --color B60205 --description "Item du registre de dette" --force > /dev/null
    gh label create "zone A" --repo "$REPO" --color 1D76DB --description "Menu, thèmes, config, sauvegarde" --force > /dev/null
    gh label create "zone B" --repo "$REPO" --color 5319E7 --description "Mini-jeux, niveaux, succès, audio, micro" --force > /dev/null
    gh label create "priorité haute" --repo "$REPO" --color D93F0B --description "Score 9" --force > /dev/null
    gh label create "priorité moyenne" --repo "$REPO" --color FBCA04 --description "Score 6" --force > /dev/null
    gh label create "priorité basse" --repo "$REPO" --color C2E0C6 --description "Score 4 ou moins" --force > /dev/null
fi

existing_titles="$(gh issue list --repo "$REPO" --state all --limit 500 --json title -q '.[].title')"

grep "^| [AB]-[0-9]" "$DEBT_FILE" | while IFS='|' read -r _ id zone description location impact proba score effort _; do
    id="$(trim "$id")"
    zone="$(trim "$zone")"
    description="$(trim "$description")"
    location="$(trim "$location")"
    score="$(trim "$score")"

    short="${description%% : *}"
    if [ ${#short} -gt 90 ]; then
        short="${short:0:87}..."
    fi
    title="$id [$zone] $short"

    if echo "$existing_titles" | grep -q "^$id "; then
        echo "skip    $id (issue already exists)"
        continue
    fi

    priority="$(priority_label "$score")"
    zone_label="zone ${id:0:1}"

    if [ "$CREATE" = false ]; then
        echo "would create  $title  [dette, $zone_label, $priority]"
        continue
    fi

    body="**Description :** $description

**Emplacement :** $location

| Impact | Proba | Score | Effort |
|---|---|---|---|
| $(trim "$impact") | $(trim "$proba") | $score | $(trim "$effort") |

Registre de dette : \`docs/DEBT.md\`, item $id."

    url="$(gh issue create --repo "$REPO" --title "$title" --body "$body" \
        --label "dette" --label "$zone_label" --label "$priority" < /dev/null)"
    echo "created $url"
    if ! gh project item-add "$PROJECT" --owner "$OWNER" --url "$url" > /dev/null 2>&1 < /dev/null; then
        echo "        already on the board (added by the Auto-add workflow)"
    fi
done
