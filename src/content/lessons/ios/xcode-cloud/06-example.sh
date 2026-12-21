#!/bin/sh
# ci_scripts/ci_post_xcodebuild.sh
set -e

# Recuperar el historial completo para poder generar notas de version.
git -C "$CI_PRIMARY_REPOSITORY_PATH" fetch --unshallow --tags || true

if [ "$CI_XCODEBUILD_ACTION" = "archive" ] && [ -n "$CI_APP_STORE_SIGNED_APP_PATH" ]; then
  ANTERIOR=$(git -C "$CI_PRIMARY_REPOSITORY_PATH" describe --tags --abbrev=0 HEAD^ 2>/dev/null || echo "")
  if [ -n "$ANTERIOR" ]; then
    git -C "$CI_PRIMARY_REPOSITORY_PATH" log --no-merges \
      --pretty=format:'- %s' "$ANTERIOR"..HEAD > "$CI_DERIVED_DATA_PATH/notas.txt"
  fi
fi
