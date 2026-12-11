#!/usr/bin/env bash

set -euo pipefail

REQUIRED_MAJOR=22
REQUIRED_MINOR=12

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
GAME_DIR="$ROOT_DIR/CodeWashGame"

if ! command -v node > /dev/null; then
    echo "Error: Node.js is not installed." >&2
    exit 1
fi

node_version="$(node -v)"
major="$(echo "$node_version" | cut -d. -f1 | tr -d v)"
minor="$(echo "$node_version" | cut -d. -f2)"

if [ "$major" -lt "$REQUIRED_MAJOR" ] || { [ "$major" -eq "$REQUIRED_MAJOR" ] && [ "$minor" -lt "$REQUIRED_MINOR" ]; }; then
    echo "Error: found Node $node_version, but at least $REQUIRED_MAJOR.$REQUIRED_MINOR is required." >&2
    echo "With nvm: nvm install $REQUIRED_MAJOR && nvm use $REQUIRED_MAJOR" >&2
    exit 1
fi

echo "Node $node_version OK"
cd "$GAME_DIR"
npm ci
echo "Installation complete. To start the game: ./scripts/run.sh dev"
