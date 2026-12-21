#!/usr/bin/env bash
# Genera candidatos y conserva el mas pequeno que alcanza el objetivo.
# Uso: ./mejor.sh original.png 80
set -euo pipefail

origen="$1"
objetivo="${2:-80}"
base="${origen%.*}"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

# Candidatos: dos sin perdida y tres con perdida a distintas calidades.
cwebp  -z 9 -lossless "$origen" -o "$tmp/webp-ll.webp"  >/dev/null 2>&1
avifenc --lossless "$origen" "$tmp/avif-ll.avif"        >/dev/null 2>&1
for q in 60 75 85; do
  cwebp  -q "$q" -m 6 "$origen" -o "$tmp/webp-$q.webp"  >/dev/null 2>&1
  avifenc -q "$q" -s 4 "$origen" "$tmp/avif-$q.avif"    >/dev/null 2>&1
done

mejor=""; mejorBytes=999999999
for c in "$tmp"/*; do
  case "$c" in
    *.webp) dwebp   "$c" -o "$tmp/d.png" >/dev/null 2>&1 ;;
    *.avif) avifdec "$c"    "$tmp/d.png" >/dev/null 2>&1 ;;
  esac
  nota=$(ssimulacra2 "$origen" "$tmp/d.png")
  bytes=$(wc -c < "$c")
  printf '%-16s %8s B  nota %s\n' "$(basename "$c")" "$bytes" "$nota"
  if [ "$(echo "$nota >= $objetivo" | bc -l)" -eq 1 ] && [ "$bytes" -lt "$mejorBytes" ]; then
    mejor="$c"; mejorBytes=$bytes
  fi
done

[ -n "$mejor" ] || { echo "Ningun candidato alcanza $objetivo"; exit 1; }
cp "$mejor" "$base.${mejor##*.}"
echo "Ganador: $(basename "$mejor") con $mejorBytes bytes"
