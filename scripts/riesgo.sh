#!/usr/bin/env bash
set -euo pipefail

base="${1:-}"
[ -n "$base" ] || { echo "riesgo: falta la base del diff"; exit 1; }

git cat-file -e "$base^{commit}" 2>/dev/null || git fetch --quiet --depth=200 origin "$base"

alto='^(\.github/workflows/|\.github/dependabot\.yml$|justfile$|scripts/riesgo\.sh$|(.*/)?justfile$'\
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

if [ -z "${PR_NUMBER:-}" ] || [ -z "${GH_TOKEN:-}" ]; then
  exit 0
fi

for otro in bajo medio alto; do
  [ "$otro" = "$nivel" ] || gh pr edit "$PR_NUMBER" --remove-label "riesgo:$otro" > /dev/null 2>&1 || true
done
if gh pr edit "$PR_NUMBER" --add-label "riesgo:$nivel" > /dev/null; then
  echo "etiqueta riesgo:$nivel puesta en el PR"
else
  echo "no se pudo poner la etiqueta riesgo:$nivel; el nivel queda solo en este log"
fi
