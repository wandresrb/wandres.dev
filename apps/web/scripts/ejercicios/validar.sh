#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

id=${1:?uso: validar.sh <id>}
ej=$raiz/exercises/$id
[ -f "$ej/problema.yaml" ] || falla "$id: no existe exercises/$id/problema.yaml"

modo=$(problema_campo "$id" modo)
if [ "$modo" != tests ]; then
  echo "omitido   $id: modo ${modo:-session}, todavía sin tests del lenguaje"
  exit 0
fi

runner=$(problema_runner "$id")
[ -n "$runner" ] || falla "$id: problema.yaml no declara perfiles"
runner_src=$(runner_dir "$runner")
lenguaje=$(jq -r .lenguaje "$runner_src/profile.json")

work=$(mktemp -d "${TMPDIR:-/tmp}/validar-$id.XXXXXX")
trap 'rm -rf "$work"' EXIT

case $lenguaje in
  rust)
    codigo=src/lib.rs
    solucion=$ej/autor/rust/solucion.rs
    equivocadas=$ej/autor/rust/equivocadas/*.rs
    cp "$runner_src/Cargo.toml" "$runner_src/Cargo.lock" "$work"
    ;;
  cpp)
    codigo=src/solution.hpp
    solucion=$ej/autor/cpp/solucion.hpp
    equivocadas=$ej/autor/cpp/equivocadas/*.hpp
    cp "$runner_src/meson.build" "$runner_src/runner.cpp" "$runner_src/doctest.h" "$work"
    ;;
  *) falla "$id: lenguaje $lenguaje sin receta de validación" ;;
esac
cp -R "$runner_src/practica/." "$work"
cp -R "$ej/inicio/." "$work"
rm -f "$work/tests/"*
cp -R "$ej/tests/." "$work/tests/"
[ -f "$work/$codigo" ] || falla "$id: inicio/ no trae $codigo"
cp "$work/$codigo" "$work/inicio.codigo"

correr() {
  : > "$work/crudo.txt"
  if [ "$lenguaje" = rust ]; then
    local cargo=(cargo test --frozen --offline --test public)
    (cd "$work" && CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$work/target}" RUSTC_BOOTSTRAP=1 "${cargo[@]}" --no-run 2> stderr.txt) \
      || { : > "$work/eventos.txt"; resolver; return; }
    (cd "$work" && CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$work/target}" RUSTC_BOOTSTRAP=1 limite "${cargo[@]}" \
      -- --test-threads=1 -Z unstable-options --format json > crudo.txt 2> stderr.txt) || true
    jq -Rr 'fromjson? | select(.type == "test") | "\(.event)\t\(.name | split("::")[0] | gsub("_"; "-"))\t\(.name)"' \
      "$work/crudo.txt" > "$work/eventos.txt"
  else
    if [ ! -d "$work/build" ]; then
      (cd "$work" && meson setup build --backend=ninja --wrap-mode=nodownload > setup.log 2>&1) || { cp "$work/setup.log" "$work/stderr.txt"; : > "$work/eventos.txt"; resolver; return; }
    fi
    ninja -C "$work/build" public > "$work/stderr.txt" 2>&1 || { : > "$work/eventos.txt"; resolver; return; }
    (cd "$work" && UBSAN_OPTIONS=halt_on_error=1 limite build/public --reporters=wandres-tests,wandres \
      --no-colors=true --no-skip=true > crudo.txt 2> stderr.txt) || true
    { grep -E '^WANDRES_(START|TEST) ' "$work/crudo.txt" || true; } | jq -Rr '
      capture("^WANDRES_(?<k>[A-Z]+) (?<j>.*)$") | .j |= fromjson
      | (if .k == "START" then "started" elif .j.ok then "ok" else "failed" end) + "\t\(.j.concepto)\t\(.j.nombre)"' \
      > "$work/eventos.txt"
  fi
  resolver
}

resolver() {
  awk -F'\t' '
    $1 == "started" { k = $2 "\t" $3; if (!(k in visto)) { visto[k] = 1; orden[++n] = k } next }
    { e[$2 "\t" $3] = $1 }
    END { for (i = 1; i <= n; i++) { k = orden[i]; print ((k in e) ? e[k] : "detenido") "\t" k } }' "$work/eventos.txt"
}

mensaje_sin_compilar() {
  echo "  no compiló o no arrancó:" >&2
  tail -n 15 "$work/stderr.txt" >&2 || true
}

resultado=
ejecutar() { resultado=$(correr); }

error_inicial=$(problema_campo "$id" error_inicial)
if [ -n "$error_inicial" ]; then
  [ "$lenguaje" = rust ] || falla "$id: error_inicial solo está definido para Rust"
  codigos=$(cd "$work" && CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$work/target}" RUSTC_BOOTSTRAP=1 \
    cargo test --frozen --offline --test public --no-run --message-format=json 2> "$work/stderr.txt" \
    | jq -r 'select(.reason == "compiler-message" and .message.level == "error") | .message.code.code // empty' \
    | sort -u | tr '\n' ' ' | sed 's/ $//' || true)
  [ -n "$codigos" ] || { mensaje_sin_compilar; falla "$id: el código inicial no falla con $error_inicial"; }
  [ "$codigos" = "$error_inicial" ] || falla "$id: el código inicial falla con $codigos, no con $error_inicial"
  inicio="no compila con $error_inicial"
else
  ejecutar
  [ -n "$resultado" ] || { mensaje_sin_compilar; falla "$id: el código inicial no compila"; }
  n_inicio=$(printf '%s\n' "$resultado" | grep -vc '^ok' || true)
  [ "$n_inicio" -gt 0 ] || falla "$id: el código inicial pasa todos los tests"
  inicio="falla $n_inicio"
fi

cp "$solucion" "$work/$codigo"
ejecutar
[ -n "$resultado" ] || { mensaje_sin_compilar; falla "$id: la solución del autor no compila"; }
if printf '%s\n' "$resultado" | grep -qv '^ok'; then
  printf '%s\n' "$resultado" | grep -v '^ok' | sed 's/^/  /' >&2
  falla "$id: la solución del autor no pasa todos los tests"
fi
n_ok=$(printf '%s\n' "$resultado" | wc -l | tr -d ' ')

n_wrong=0
for wrong in $equivocadas; do
  [ -f "$wrong" ] || continue
  nombre=$(basename "$wrong")
  concepto=$(head -n 1 "$wrong" | sed -n 's#^// *concepto: *\(.*[^ ]\) *$#\1#p')
  [ -n "$concepto" ] || falla "$id: $nombre no empieza con // concepto: <id>"
  cp "$wrong" "$work/$codigo"
  ejecutar
  [ -n "$resultado" ] || { mensaje_sin_compilar; falla "$id: la equivocada $nombre no compila"; }
  fallados=$(printf '%s\n' "$resultado" | awk -F'\t' '$1 != "ok" { print $2 }' | sort -u)
  if ! printf '%s\n' "$fallados" | grep -qxF "$concepto"; then
    falla "$id: la equivocada $nombre no falla ningún test de $concepto (fallan: $(echo $fallados))"
  fi
  n_wrong=$((n_wrong + 1))
done

echo "validado  $id: $n_ok tests pasan con la solución, el inicio $inicio, $n_wrong equivocadas detectadas"
