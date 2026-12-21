# Color y ORM en ETC1S, con calidad alta del libro de codigos
gltf-transform etc1s modelo.glb salida.glb \
  --slots "!normalTexture" --quality 200

# Las normales aparte, en UASTC con Zstd
gltf-transform uastc salida.glb final.glb \
  --slots "normalTexture" --level 4 --zstd 18
