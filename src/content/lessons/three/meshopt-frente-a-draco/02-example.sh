# Meshopt, con cuantizacion por defecto
gltf-transform meshopt modelo.glb salida.glb --level high

# Draco
gltf-transform draco modelo.glb salida.glb \
  --method edgebreaker \
  --quantize-position 14 --quantize-normal 10 --quantize-texcoord 12
