#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

VERSION="$(node -p "require('./manifest.json').version")"
OUTPUT="${1:-inpol-statuses-updates-${VERSION}.xpi}"
if [[ "$OUTPUT" != /* ]]; then
  OUTPUT="$SCRIPT_DIR/$OUTPUT"
fi

npm run build

STAGING_DIR="$(mktemp -d)"
trap 'rm -rf "$STAGING_DIR"' EXIT

mkdir -p "$STAGING_DIR/dist" "$STAGING_DIR/assets"
cp manifest.json README.md "$STAGING_DIR/"
cp dist/content.js "$STAGING_DIR/dist/"
cp assets/icon-48.png assets/icon-96.png assets/icon-128.png assets/new_logo.png "$STAGING_DIR/assets/"

(
  cd "$STAGING_DIR"
  rm -f "$OUTPUT"
  zip -q -r "$OUTPUT" manifest.json README.md dist assets
)

echo "Created $OUTPUT"
