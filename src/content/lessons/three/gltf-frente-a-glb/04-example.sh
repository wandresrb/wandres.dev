# De .gltf separado a .glb
gltf-transform copy modelo.gltf modelo.glb

# De .glb a .gltf separado, con las texturas extraidas a ficheros
gltf-transform copy modelo.glb salida/modelo.gltf

# Ver que hay dentro, sin abrir nada
gltf-transform inspect modelo.glb
