#!/usr/bin/env bash
set -e
IN="$1"; OUT="$2"; TMP=$(mktemp -d)

gltf-transform prune   "$IN"          "$TMP/1.glb" --keep-attributes false
gltf-transform dedup   "$TMP/1.glb"   "$TMP/2.glb"
gltf-transform resize  "$TMP/2.glb"   "$TMP/3.glb" --width 1024 --height 1024
gltf-transform palette "$TMP/3.glb"   "$TMP/4.glb" --min 5
gltf-transform join    "$TMP/4.glb"   "$TMP/5.glb"
gltf-transform etc1s   "$TMP/5.glb"   "$TMP/6.glb" --slots '!normalTexture' --quality 200
gltf-transform uastc   "$TMP/6.glb"   "$TMP/7.glb" --slots 'normalTexture' --level 4 --zstd 18
gltf-transform weld    "$TMP/7.glb"   "$TMP/8.glb"
gltf-transform reorder "$TMP/8.glb"   "$TMP/9.glb"
gltf-transform meshopt "$TMP/9.glb"   "$OUT"       --level high

gltf-transform inspect "$OUT"
rm -rf "$TMP"
