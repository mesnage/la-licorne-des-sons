#!/usr/bin/env bash
# Publish both existing game origins from one immutable snapshot.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
revision=$(git rev-parse HEAD)
case "${1:-}" in
  --verify) ;;
  "")
    git fetch origin main
    if [[ $(git branch --show-current) != main || $revision != "$(git rev-parse FETCH_HEAD)" ]] || ! git diff --quiet HEAD; then
      echo "Commit and push main, then run npm run release again." >&2
      exit 1
    fi
    ;;
  *) exit 2 ;;
esac
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
git archive "$revision" | tar -xf - -C "$stage"
cd "$stage"
if [[ $# == 0 ]]; then
  npm run check
  npm test
fi
primary=$(sed -nE 's/.*"name": "([^"]+)".*/\1/p' wrangler.jsonc)
test -n "$primary"
for site in "$primary" "$primary-pixijs"; do
  if [[ $# == 0 ]]; then
    npx --yes wrangler@4.171.0 deploy --name "$site"
  fi
  for file in index.html sw.js js/parcours/{app,map,unit-review,offline-files}.js js/pixi-candy/candy.js assets/storybook/candy.webp; do
    curl -fsSL --retry 3 "https://$site.robin-mesnage.workers.dev/$file" | cmp - "$file"
  done
  echo "Verified $site at $revision"
done
