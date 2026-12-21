#!/usr/bin/env bash
# Calidad AVIF minima que alcanza una puntuacion objetivo.
# Uso: ./calidad.sh original.png 80
set -euo pipefail

origen="$1"
objetivo="${2:-80}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

bajo=20
alto=90
mejor=90

while [ "$bajo" -le "$alto" ]; do
  medio=$(( (bajo + alto) / 2 ))
  avifenc -q "$medio" -s 6 "$origen" "$tmp/p.avif" >/dev/null 2>&1
  avifdec "$tmp/p.avif" "$tmp/p.png"  >/dev/null 2>&1
  nota=$(ssimulacra2 "$origen" "$tmp/p.png")
  bytes=$(wc -c < "$tmp/p.avif")
  printf 'q=%-3s nota=%-8s %s bytes\n' "$medio" "$nota" "$bytes"

  if [ "$(echo "$nota >= $objetivo" | bc -l)" -eq 1 ]; then
    mejor=$medio
    alto=$(( medio - 1 ))
  else
    bajo=$(( medio + 1 ))
  fi
done

echo "Calidad minima para alcanzar $objetivo: $mejor"
# Codificacion final con mas esfuerzo: mismo resultado, menos bytes.
avifenc -q "$mejor" -s 2 "$origen" "${origen%.*}.avif"
