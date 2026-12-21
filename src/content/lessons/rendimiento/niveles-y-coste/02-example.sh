#!/usr/bin/env bash
# Curva de nivel, tamano y tiempo para un fichero concreto.
FICHERO="$1"
ORIGINAL=$(wc -c < "$FICHERO")
echo "original: $ORIGINAL bytes"
printf "%-6s %-12s %-10s %-10s\n" nivel bytes ratio "ms"

for N in 1 4 5 6 9 11; do
  INICIO=$(date +%s%N)
  BYTES=$(brotli -q "$N" -c "$FICHERO" | wc -c)
  FIN=$(date +%s%N)
  MS=$(( (FIN - INICIO) / 1000000 ))
  RATIO=$(echo "scale=3; $ORIGINAL / $BYTES" | bc)
  printf "%-6s %-12s %-10s %-10s\n" "$N" "$BYTES" "$RATIO" "$MS"
done
