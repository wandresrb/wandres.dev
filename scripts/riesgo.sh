#!/usr/bin/env bash
set -euo pipefail

base="${1:-${CI_MERGE_REQUEST_DIFF_BASE_SHA:-}}"
[ -n "$base" ] || { echo "riesgo: falta la base del diff"; exit 1; }

git cat-file -e "$base^{commit}" 2>/dev/null || git fetch --quiet --depth=200 origin "$base"

alto='^(\.gitlab-ci\.yml$|justfile$|scripts/riesgo\.sh$|(.*/)?\.gitlab-ci\.yml$|(.*/)?justfile$'\
'|apps/web/(wrangler[^/]*\.toml|migrations/|openapi\.yaml|src/api/contract/|src/api/auth|src/api/routes/auth|src/pages/api/auth/|src/lib/auth|scripts/(auth-|d1-guard|oauth-))'\
'|apps/web/src/curriculum/versiones\.json$'\
'|apps/web/(scripts/ejercicios/|src/curriculum/runners\.yaml$)'\
'|infra/.*\.tf$'\
'|.*(recibo|receipt))'
bajo='(\.mdx?$|(^|/)docs/|^apps/web/src/content/)'

archivos=$(git diff --name-only "$base" HEAD)
[ -n "$archivos" ] || { echo "riesgo: el diff está vacío"; exit 1; }

nivel=medio
if grep -Eiq "$alto" <<<"$archivos"; then
  nivel=alto
elif ! grep -Evq "$bajo" <<<"$archivos"; then
  nivel=bajo
fi

echo "Archivos del diff:"
sed 's/^/  /' <<<"$archivos"
echo "Archivos de riesgo alto:"
grep -Ei "$alto" <<<"$archivos" | sed 's/^/  /' || true
echo "riesgo: $nivel"

if [ -z "${CI_MERGE_REQUEST_IID:-}" ] || [ -z "${CI_JOB_TOKEN:-}" ]; then
  exit 0
fi

url="$CI_API_V4_URL/projects/$CI_PROJECT_ID/merge_requests/$CI_MERGE_REQUEST_IID"
codigo=$(curl --silent --output /dev/null --write-out '%{http_code}' --request PUT \
  --header "JOB-TOKEN: $CI_JOB_TOKEN" \
  --data-urlencode "labels=riesgo::$nivel" "$url")
if [ "$codigo" = 200 ]; then
  echo "etiqueta riesgo::$nivel puesta en el MR"
else
  echo "no se pudo poner la etiqueta (HTTP $codigo): CI_JOB_TOKEN no puede editar el MR; el nivel queda solo en este log"
fi
