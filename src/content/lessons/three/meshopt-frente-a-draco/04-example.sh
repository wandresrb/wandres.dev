# -c aplica meshopt; -cc usa el modo de mayor compresion
gltfpack -i entrada.gltf -o salida.glb -cc

# Anadiendo compresion de texturas a KTX2 en la misma pasada
gltfpack -i entrada.gltf -o salida.glb -cc -tc
