#!/bin/sh
# ci_scripts/ci_pre_xcodebuild.sh
set -e
cd "$CI_PRIMARY_REPOSITORY_PATH"

# Solo tocar la version cuando el flujo va a archivar de verdad.
if [ "$CI_XCODEBUILD_ACTION" = "archive" ]; then
  agvtool new-version -all "$CI_BUILD_NUMBER"
  echo "Version de compilacion fijada a $CI_BUILD_NUMBER"
fi

# En propuestas de cambio no hace falta trabajo extra de release.
if [ -n "$CI_PULL_REQUEST_NUMBER" ]; then
  echo "Flujo de propuesta $CI_PULL_REQUEST_NUMBER: se omite la preparacion de entrega"
fi
