# Esquema conceptual del calculo, de hojas a raiz
hash_archivos = H(blob_a + blob_b + blob_c ...)
hash_deps     = H(version_resuelta_de_cada_dependencia)
hash_env      = H(nombre=valor de cada variable declarada)
hash_flags    = H(modo + target + opciones + definicion de la tarea)

# La raiz del arbol: el hash de la tarea
hash_tarea = H(hash_archivos + hash_deps + hash_env + hash_flags + hashes_rio_arriba)
