#!/usr/bin/env bash
set -euo pipefail

git worktree add /tmp/base origin/main
(cd /tmp/base && npm ci && npm run build && npm run preview -- --port 4001 &)
(npm run build && npm run preview -- --port 4002 &)
sleep 8

for i in $(seq 1 6); do
  npx lighthouse http://localhost:4001/ --quiet --output=json \
    --output-path="res/base-$i.json" --only-categories=performance
  npx lighthouse http://localhost:4002/ --quiet --output=json \
    --output-path="res/cambio-$i.json" --only-categories=performance
done
