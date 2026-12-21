# Color y ORM en ETC1S
gltf-transform etc1s p5.glb p6.glb --slots "!normalTexture" --quality 200

# Normales en UASTC, que tolera mal ETC1S
gltf-transform uastc p6.glb p7.glb --slots "normalTexture" --level 4 --zstd 18
