#!/usr/bin/env bash
set -uo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

salida=$(mktemp -d "${TMPDIR:-/tmp}/validar-lote.XXXXXX")
trap 'rm -rf "$salida"' EXIT

total=0
fallidos=()
while read -r id; do
  [ -n "$id" ] || continue
  total=$((total + 1))
  inicio=$SECONDS
  if "$(dirname "${BASH_SOURCE[0]}")/validar.sh" "$id" > "$salida/$id.out" 2>&1; then
    sed "s/\$/ ($((SECONDS - inicio)) s)/" "$salida/$id.out"
  else
    cat "$salida/$id.out"
    motivo=$(sed -n 's/^error: *//p' "$salida/$id.out" | tail -n 1)
    motivo=${motivo#"$id: "}
    fallidos+=("$id: ${motivo:-sin mensaje, ver el registro de arriba}")
  fi
done

echo
echo "$total ejercicios, ${#fallidos[@]} fallidos"
if [ "${#fallidos[@]}" -gt 0 ]; then
  echo "Fallaron:" >&2
  printf '  %s\n' "${fallidos[@]}" >&2
  exit 1
fi
