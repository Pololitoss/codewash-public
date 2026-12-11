#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
GAME_DIR="$ROOT_DIR/CodeWashGame"

usage() {
    echo "Usage: $0 <dev|electron|build|lint|package>"
    echo ""
    echo "  dev       start the game in the browser (http://localhost:5173)"
    echo "  electron  start the game in an Electron window"
    echo "  build     create the production build in CodeWashGame/dist/"
    echo "  lint      check the code with ESLint"
    echo "  package   create the executable in CodeWashGame/release/"
}

if [ $# -ne 1 ]; then
    usage >&2
    exit 1
fi

case "$1" in
    dev)       command="dev" ;;
    electron)  command="electron:dev" ;;
    build)     command="build" ;;
    lint)      command="lint" ;;
    package)   command="electron:build" ;;
    -h|--help) usage; exit 0 ;;
    *)
        echo "Unknown command: $1" >&2
        usage >&2
        exit 1
        ;;
esac

if [ ! -d "$GAME_DIR/node_modules" ]; then
    echo "Error: dependencies are not installed. Run ./scripts/install.sh first." >&2
    exit 1
fi

cd "$GAME_DIR"
npm run "$command"
