#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
GAME_DIR="$ROOT_DIR/CodeWashGame"

if [ $# -ne 1 ]; then
    echo "Usage: $0 <name>   (example: $0 baseline)" >&2
    exit 1
fi

OUT_DIR="$ROOT_DIR/docs/metrics/$1"
TMP_DIR="$(mktemp -d)"

for tool in cloc jq; do
    if ! command -v "$tool" > /dev/null; then
        echo "Error: $tool is not installed (brew install $tool)." >&2
        exit 1
    fi
done

if [ ! -d "$GAME_DIR/node_modules" ]; then
    echo "Error: dependencies are not installed. Run ./scripts/install.sh first." >&2
    exit 1
fi

mkdir -p "$OUT_DIR"
cd "$GAME_DIR"

echo "1/3 File sizes (cloc)"
cloc src --by-file --quiet --include-lang=JavaScript,JSX > "$OUT_DIR/sizes.txt"

echo "2/3 Cyclomatic complexity (ESLint)"
npx eslint src --rule '{"complexity": ["warn", 0]}' -f json -o "$TMP_DIR/eslint.json" || true

jq --arg root "$GAME_DIR/" 'map(.filePath |= ltrimstr($root) | del(.source))' \
    "$TMP_DIR/eslint.json" > "$OUT_DIR/complexity.json"

jq -r '.[] | .filePath as $file | .messages[] | select(.ruleId == "complexity")
    | "\(.message | capture("complexity of (?<n>[0-9]+)").n)\t\($file):\(.line)"' \
    "$OUT_DIR/complexity.json" | sort -rn > "$TMP_DIR/complexity.txt"

{
    awk '{ total += $1; if ($1 > max) max = $1; if ($1 > 10) over10++; if ($1 > 20) over20++ }
        END { printf "functions: %d\nmax: %d\naverage: %.1f\nover 10: %d\nover 20: %d\n", NR, max, total / NR, over10, over20 }' \
        "$TMP_DIR/complexity.txt"
    echo ""
    cat "$TMP_DIR/complexity.txt"
} > "$OUT_DIR/complexity.txt"

echo "3/3 Duplication (jscpd)"
npx --yes jscpd@4.3.0 src --min-tokens 50 --reporters json --output "$TMP_DIR" --silent > /dev/null
cp "$TMP_DIR/jscpd-report.json" "$OUT_DIR/duplication.json"

jq -r '.statistics.total as $t
    | "duplicated lines: \($t.duplicatedLines) / \($t.lines) (\($t.percentage) %)",
      "clones: \($t.clones)",
      "",
      (.duplicates[] | "\(.lines) lines\t\(.firstFile.name):\(.firstFile.start)-\(.firstFile.end)\t\(.secondFile.name):\(.secondFile.start)-\(.secondFile.end)")' \
    "$OUT_DIR/duplication.json" > "$OUT_DIR/duplication.txt"

rm -rf "$TMP_DIR"
echo "Done. Results in docs/metrics/$1/"
